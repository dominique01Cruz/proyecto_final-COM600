require('./tracing');
const logger = require('./logger');
const { crearApp } = require('./app');
const { migrate, pool } = require('./db');

async function main() {
  await migrate();

  const app = crearApp();
  const puerto = Number(process.env.PORT || 3004);
  const servidor = app.listen(puerto, () => {
    logger.info({ puerto }, 'ms-pagos escuchando');
  });

  require('./messaging/PedidoConsumer').iniciar();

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
