const redis = require('../redis');
const { procesarEvento } = require('../notifLogic');
const { iniciarConsumidor } = require('./dlq');
const logger = require('../logger');

async function procesarMensaje(msg) {
  const contenido = JSON.parse(msg.content.toString());
  const tipoEvento = msg.fields.routingKey;
  if (!['pedido.creado', 'pedido.confirmado'].includes(tipoEvento)) {
    throw new Error(`tipo de evento no esperado: ${tipoEvento}`);
  }
  return procesarEvento({ evento: contenido, tipoEvento, redis, logger });
}

function iniciar() {
  const url = process.env.RABBITMQ_URL || 'amqp://rapidfood:rapidfood_dev_pwd@localhost:5672';
  return iniciarConsumidor(url, procesarMensaje, logger).catch((err) => {
    logger.error({ err: err.message }, 'no se pudo iniciar el consumidor RabbitMQ');
    setTimeout(iniciar, 5000);
  });
}

module.exports = { iniciar, procesarMensaje };
