const { pool } = require('../src/db');
const { decidirAprobacion, construirPagina } = require('../src/pagoLogic');

const PEDIDOS = Array.from({ length: 20 }, (_, i) => i + 1);

async function seed() {
  let insertados = 0;
  for (const pedidoId of PEDIDOS) {
    const decision = decidirAprobacion(`pedido:${pedidoId}`);
    const monto = Math.round((15 + (pedidoId * 7) % 80 + 0.5) * 100) / 100;
    await pool.query(
      `INSERT INTO pagos (pedido_id, monto, estado, motivo_rechazo)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (pedido_id) DO NOTHING`,
      [pedidoId, monto, decision.aprobado ? 'APROBADO' : 'RECHAZADO', decision.motivo]
    );
    insertados += 1;
  }
  return insertados;
}

if (require.main === module) {
  const { migrate } = require('../src/db');
  (async () => {
    await migrate();
    const n = await seed();
    process.stdout.write(`Seed de pagos completado: ${n} registros\n`);
    await pool.end();
    process.exit(0);
  })().catch((err) => {
    process.stderr.write(`Seed fallido: ${err.message}\n`);
    process.exit(1);
  });
}

module.exports = { seed, construirPagina };
