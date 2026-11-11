const express = require('express');
const bcrypt = require('bcrypt');
const { pool } = require('../db');
const { middlewareAutenticacion, exigirRoles } = require('../auth');
const { ROLES } = require('../roles');
const { validarNuevoCliente, sanitizarCliente, construirPagina } = require('../clienteLogic');

const router = express.Router();
const COST = 12;

router.use(middlewareAutenticacion);

router.get('/', async (req, res, next) => {
  try {
    const { pagina = 1, limite = 10, rol, nombre, ids } = req.query;
    const pg = Math.max(1, Number(pagina) || 1);
    const lm = Math.min(100, Math.max(1, Number(limite) || 10));

    if (ids) {
      const lista = String(ids)
        .split(',')
        .map((v) => Number(v))
        .filter((v) => Number.isInteger(v) && v > 0);
      if (lista.length === 0) {
        return res.json({ resultados: [] });
      }
      if (req.user.rol === ROLES.ADMIN) {
        const { rows } = await pool.query(
          'SELECT id, nombre, email, rol, direccion, created_at FROM clientes WHERE id = ANY($1::bigint[])',
          [lista]
        );
        return res.json({ resultados: rows.map(sanitizarCliente) });
      }
      const { rows } = await pool.query(
        'SELECT id, nombre, email, rol, direccion, created_at FROM clientes WHERE id = ANY($1::bigint[]) AND id = $2',
        [lista, req.user.id]
      );
      return res.json({ resultados: rows.map(sanitizarCliente) });
    }

    if (req.user.rol !== ROLES.ADMIN) {
      return res.status(403).json({ error: 'Solo administradores pueden listar clientes' });
    }

    const condiciones = [];
    const valores = [];
    if (rol) {
      valores.push(rol);
      condiciones.push(`rol = $${valores.length}`);
    }
    if (nombre) {
      valores.push(`%${nombre}%`);
      condiciones.push(`nombre ILIKE $${valores.length}`);
    }
    const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
    const { rows: conteo } = await pool.query(`SELECT COUNT(*)::int AS n FROM clientes ${where}`, valores);
    const total = conteo[0].n;
    valores.push(lm, (pg - 1) * lm);
    const { rows } = await pool.query(
      `SELECT id, nombre, email, rol, direccion, created_at FROM clientes ${where}
       ORDER BY id LIMIT $${valores.length - 1} OFFSET $${valores.length}`,
      valores
    );
    return res.json(construirPagina(rows.map(sanitizarCliente), total, pg, lm));
  } catch (err) {
    return next(err);
  }
});

router.get('/me', (req, res, next) => {
  pool
    .query('SELECT id, nombre, email, rol, direccion, created_at FROM clientes WHERE id = $1', [req.user.id])
    .then(({ rows }) => {
      if (rows.length === 0) {
        return res.status(404).json({ error: 'Cliente no encontrado' });
      }
      return res.json(sanitizarCliente(rows[0]));
    })
    .catch(next);
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'id invalido' });
    }
    if (req.user.rol !== ROLES.ADMIN && req.user.id !== id) {
      return res.status(403).json({ error: 'No puede ver datos de otro cliente' });
    }
    const { rows } = await pool.query(
      'SELECT id, nombre, email, rol, direccion, created_at FROM clientes WHERE id = $1',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    return res.json(sanitizarCliente(rows[0]));
  } catch (err) {
    return next(err);
  }
});

router.post('/', exigirRoles(ROLES.ADMIN), async (req, res, next) => {
  try {
    const validacion = validarNuevoCliente(req.body);
    if (!validacion.ok) {
      return res.status(400).json({ error: 'Datos invalidos', detalles: validacion.errores });
    }
    const passwordHash = await bcrypt.hash(req.body.password, COST);
    const { rows } = await pool.query(
      `INSERT INTO clientes (nombre, email, password_hash, rol, direccion)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nombre, email, rol, direccion, created_at`,
      [req.body.nombre.trim(), req.body.email.toLowerCase(), passwordHash, req.body.rol, req.body.direccion || null]
    );
    return res.status(201).json(sanitizarCliente(rows[0]));
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'El email ya esta registrado' });
    }
    return next(err);
  }
});

router.put('/:id', exigirRoles(ROLES.ADMIN), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'id invalido' });
    }
    const { rows: existe } = await pool.query('SELECT id FROM clientes WHERE id = $1', [id]);
    if (existe.length === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    const campos = [];
    const valores = [];
    if (req.body.nombre !== undefined) {
      valores.push(String(req.body.nombre).trim());
      campos.push(`nombre = $${valores.length}`);
    }
    if (req.body.direccion !== undefined) {
      valores.push(req.body.direccion);
      campos.push(`direccion = $${valores.length}`);
    }
    if (req.body.rol !== undefined) {
      if (!['cliente', 'restaurante', 'admin'].includes(req.body.rol)) {
        return res.status(400).json({ error: 'rol invalido' });
      }
      valores.push(req.body.rol);
      campos.push(`rol = $${valores.length}`);
    }
    if (req.body.password !== undefined) {
      if (String(req.body.password).length < 8) {
        return res.status(400).json({ error: 'password: minimo 8 caracteres' });
      }
      valores.push(await bcrypt.hash(req.body.password, COST));
      campos.push(`password_hash = $${valores.length}`);
    }
    if (campos.length === 0) {
      return res.status(400).json({ error: 'Sin campos para actualizar' });
    }
    valores.push(id);
    const { rows } = await pool.query(
      `UPDATE clientes SET ${campos.join(', ')} WHERE id = $${valores.length}
       RETURNING id, nombre, email, rol, direccion, created_at`,
      valores
    );
    return res.json(sanitizarCliente(rows[0]));
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', exigirRoles(ROLES.ADMIN), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'id invalido' });
    }
    const { rowCount } = await pool.query('DELETE FROM clientes WHERE id = $1', [id]);
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
