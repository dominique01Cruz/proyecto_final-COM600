require('./tracing');
const logger = require('./logger');
const { crearApp } = require('./app');
const { migrate, pool } = require('./db');
const { seedSiVacio } = require('../scripts/seed');

async function main() {
  await migrate();
  await seedSiVacio();

  const app = crearApp();
  const puerto = Number(process.env.PORT || 3001);
  const servidor = app.listen(puerto, () => {
    logger.info({ puerto }, 'ms-clientes escuchando');
  });

  require('./grpc/server').iniciarServidorGrpc();

  const cerrar = () => {
    servidor.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  };
  process.on('SIGTERM', cerrar);
  process.on('SIGINT', cerrar);
}

main().catch((err) => {
  logger.error({ err: err.message, stack: err.stack }, 'arranque fallido');
  pool.end().finally(() => process.exit(1));
});
