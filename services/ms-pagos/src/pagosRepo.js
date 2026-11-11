const { pool } = require('./db');

async function registrarIdempotencia(clave) {
  const { rowCount } = await pool.query(
    'INSERT INTO idempotency_keys (clave) VALUES ($1) ON CONFLICT (clave) DO NOTHING',
    [clave]
  );
  return rowCount > 0;
}

async function guardarPago(pago) {
  const { rows } = await pool.query(
    `INSERT INTO pagos (pedido_id, monto, estado, motivo_rechazo)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (pedido_id) DO NOTHING
     RETURNING id, pedido_id, monto, estado, motivo_rechazo, created_at`,
    [pago.pedidoId, pago.monto, pago.estado, pago.motivoRechazo]
  );
  return rows[0] || null;
}

async function listar(pagina, limite) {
  const pg = Math.max(1, Number(pagina) || 1);
  const lm = Math.min(100, Math.max(1, Number(limite) || 10));
  const { rows: conteo } = await pool.query('SELECT COUNT(*)::int AS n FROM pagos');
  const total = conteo[0].n;
  const { rows } = await pool.query(
    `SELECT id, pedido_id, monto, estado, motivo_rechazo, created_at
     FROM pagos ORDER BY id DESC LIMIT $1 OFFSET $2`,
    [lm, (pg - 1) * lm]
  );
  return { total, pagina: pg, limite: lm, resultados: rows };
}

async function obtener(id) {
  const { rows } = await pool.query(
    `SELECT id, pedido_id, monto, estado, motivo_rechazo, created_at
     FROM pagos WHERE id = $1`,
    [id]
  );
  return rows[0] || null;
}

async function porPedido(pedidoId) {
  const { rows } = await pool.query(
    `SELECT id, pedido_id, monto, estado, motivo_rechazo, created_at
     FROM pagos WHERE pedido_id = $1 ORDER BY id`,
    [pedidoId]
  );
  return rows;
}

module.exports = { registrarIdempotencia, guardarPago, listar, obtener, porPedido };
