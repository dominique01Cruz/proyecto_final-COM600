const amqp = require('amqplib');

const EXCHANGE = 'rapidfood.events';
const DLX = 'rapidfood.dlx';
const COLA_PRINCIPAL = process.env.RABBITMQ_QUEUE || 'pagos.entrada';
const COLA_DLQ = process.env.RABBITMQ_DLQ || 'pagos.dlq';
const MAX_REINTENTOS = 3;

async function declararTopologia(channel) {
  await channel.assertExchange(EXCHANGE, 'topic', { durable: true });
  await channel.assertExchange(DLX, 'topic', { durable: true });
  await channel.assertQueue(COLA_PRINCIPAL, {
    durable: true,
    arguments: {
      'x-dead-letter-exchange': DLX,
      'x-dead-letter-routing-key': COLA_DLQ,
    },
  });
  await channel.assertQueue(COLA_DLQ, { durable: true });
  await channel.bindQueue(COLA_DLQ, DLX, COLA_DLQ);
  await channel.bindQueue(COLA_PRINCIPAL, EXCHANGE, 'pedido.creado');
}

function contarReintentos(msg) {
  const cabeceras = msg.properties.headers || {};
  return Number(cabeceras['x-retry-count'] || 0);
}

function reintentar(channel, msg) {
  const reintentos = contarReintentos(msg);
  if (reintentos < MAX_REINTENTOS) {
    channel.publish(EXCHANGE, msg.fields.routingKey, msg.content, {
      persistent: true,
      headers: {
        ...(msg.properties.headers || {}),
        'x-retry-count': reintentos + 1,
      },
    });
    return true;
  }
  return false;
}

function enviarADlq(channel, msg, motivo) {
  channel.sendToQueue(COLA_DLQ, msg.content, {
    persistent: true,
    headers: {
      ...(msg.properties.headers || {}),
      'x-death-reason': String(motivo || 'error de procesamiento'),
    },
  });
}

async function iniciarConsumidor(url, procesador, logger) {
  const conexion = await amqp.connect(url);
  conexion.on('close', () => {
    logger.warn('conexion RabbitMQ cerrada, reintentando en 5s');
    setTimeout(() => iniciarConsumidor(url, procesador, logger), 5000);
  });
  const channel = await conexion.createChannel();
  channel.prefetch(10);
  await declararTopologia(channel);

  channel.consume(COLA_PRINCIPAL, async (msg) => {
    if (!msg) return;
    try {
      await procesador(msg, channel);
      channel.ack(msg);
    } catch (err) {
      logger.error({ err: err.message }, 'error procesando evento de pago');
      if (reintentar(channel, msg)) {
        channel.ack(msg);
      } else {
        enviarADlq(channel, msg, err.message);
        channel.ack(msg);
      }
    }
  });

  logger.info({ cola: COLA_PRINCIPAL }, 'consumidor RabbitMQ activo');
  return { conexion, channel };
}

async function publicarEvento(channel, routingKey, payload) {
  await channel.publish(EXCHANGE, routingKey, Buffer.from(JSON.stringify(payload)), {
    persistent: true,
    contentType: 'application/json',
  });
}

module.exports = {
  EXCHANGE,
  DLX,
  COLA_PRINCIPAL,
  COLA_DLQ,
  declararTopologia,
  iniciarConsumidor,
  publicarEvento,
  contarReintentos,
  reintentar,
  enviarADlq,
  MAX_REINTENTOS,
};
