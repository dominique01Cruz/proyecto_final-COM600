const express = require('express');
const bcrypt = require('bcrypt');
const { pool } = require('../db');
const { firmarAccessToken, firmarRefreshToken, verificarToken } = require('../auth');
const { validarNuevoCliente, sanitizarCliente } = require('../clienteLogic');
const logger = require('../logger');

const router = express.Router();
const COST = 12;

router.post('/register', async (req, res, next) => {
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
    const cliente = rows[0];
    const accessToken = firmarAccessToken(cliente);
    const refreshToken = firmarRefreshToken(cliente);
    return res.status(201).json({ cliente: sanitizarCliente(cliente), accessToken, refreshToken });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'El email ya esta registrado' });
    }
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'email y password son obligatorios' });
    }
    const { rows } = await pool.query(
      'SELECT id, nombre, email, password_hash, rol, direccion, created_at FROM clientes WHERE email = $1',
      [String(email).toLowerCase()]
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales invalidas' });
    }
    const cliente = rows[0];
    const ok = await bcrypt.compare(password, cliente.password_hash);
    if (!ok) {
      return res.status(401).json({ error: 'Credenciales invalidas' });
    }
    const accessToken = firmarAccessToken(cliente);
    const refreshToken = firmarRefreshToken(cliente);
    logger.info({ clienteId: cliente.id }, 'login exitoso');
    return res.json({ cliente: sanitizarCliente(cliente), accessToken, refreshToken });
  } catch (err) {
    return next(err);
  }
});

router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body || {};
    if (!refreshToken) {
      return res.status(400).json({ error: 'refreshToken requerido' });
    }
    let claims;
    try {
      claims = verificarToken(refreshToken);
    } catch {
      return res.status(401).json({ error: 'refresh token invalido o expirado' });
    }
    if (claims.tipo !== 'refresh') {
      return res.status(401).json({ error: 'Token de tipo incorrecto' });
    }
    const { rows } = await pool.query(
      'SELECT id, nombre, email, rol, direccion, created_at FROM clientes WHERE id = $1',
      [Number(claims.sub)]
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Cliente no encontrado' });
    }
    const cliente = rows[0];
    return res.json({ accessToken: firmarAccessToken(cliente) });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
