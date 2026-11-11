const { pool } = require('../db');
const { procesarPedidoCreado } = require('../pagoLogic');
const { registrarIdempotencia, guardarPago } = require('../pagosRepo');
const { publicarEvento } = require('./dlq');
const { ejecutarConResiliencia } = require('../circuitBreaker');
const { pagosProcesadosTotal } = require('../metrics');
const logger = require('../logger');

const SERVICE_NAME = process.env.OTEL_SERVICE_NAME || 'ms-pagos';

async function procesarMensaje(msg, channel) {
  const contenido = JSON.parse(msg.content.toString());
  return procesarPedidoCreado(contenido, {
    registrarIdempotencia,
    guardarPago: (pago) => ejecutarConResiliencia(() => guardarPago(pago)),
    publicar: (routingKey, payload) => publicarEvento(channel, routingKey, payload),
  });
}

function iniciar() {
  const url = process.env.RABBITMQ_URL || 'amqp://rapidfood:rapidfood_dev_pwd@localhost:5672';
  const { iniciarConsumidor } = require('./dlq');

  return iniciarConsumidor(
    url,
    async (msg, channel) => {
      const resultado = await procesarMensaje(msg, channel);
      if (resultado.procesado) {
        pagosProcesadosTotal.inc({ resultado: resultado.estado, service: SERVICE_NAME });
        logger.info(
          { pedidoId: JSON.parse(msg.content.toString()).pedidoId, estado: resultado.estado },
          'pago procesado'
        );
      } else {
        logger.info({ motivo: resultado.motivo }, 'evento descartado por idempotencia');
      }
    },
    logger
  ).catch((err) => {
    logger.error({ err: err.message }, 'no se pudo iniciar el consumidor RabbitMQ');
    setTimeout(iniciar, 5000);
  });
}

module.exports = { iniciar, procesarMensaje, pool };
