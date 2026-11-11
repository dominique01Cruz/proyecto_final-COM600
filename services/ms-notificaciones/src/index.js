require('./tracing');
const logger = require('./logger');
const { crearApp } = require('./app');

async function main() {
  const app = crearApp();
  const puerto = Number(process.env.PORT || 3005);
  const servidor = app.listen(puerto, () => {
    logger.info({ puerto }, 'ms-notificaciones escuchando');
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
  process.exit(1);
});
