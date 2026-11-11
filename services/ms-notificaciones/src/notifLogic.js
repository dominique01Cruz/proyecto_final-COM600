const crypto = require('crypto');

const CLAVE_IDEMPOTENCIA = (pedidoId, tipoEvento) => `notif:${pedidoId}:${tipoEvento}`;

function construirNotificacion(evento, tipoEvento) {
  const pedidoId = Number(evento.pedidoId);
  return {
    id: crypto.randomUUID(),
    pedidoId,
    clienteId: Number(evento.clienteId) || null,
    restauranteId: evento.restauranteId || null,
    tipoEvento,
    estado: evento.estado || null,
    total: Number(evento.total) || null,
    motivo: evento.motivo || null,
    mensaje:
      tipoEvento === 'pedido.creado'
        ? `Pedido #${pedidoId} recibido, en espera de pago`
        : `Pedido #${pedidoId} confirmado y en preparacion`,
    createdAt: new Date().toISOString(),
  };
}

async function procesarEvento({ evento, tipoEvento, redis, logger }) {
  const pedidoId = Number(evento.pedidoId);
  if (!Number.isInteger(pedidoId) || pedidoId <= 0) {
    throw new Error('pedidoId invalido en el evento');
  }
  const clave = CLAVE_IDEMPOTENCIA(pedidoId, tipoEvento);
  const adquirida = await redis.set(clave, '1', 'EX', 86400, 'NX');
  if (!adquirida) {
    return { procesado: false, motivo: 'evento duplicado descartado' };
  }
  const notificacion = construirNotificacion(evento, tipoEvento);
  await redis.hset(`notif:${notificacion.id}`, notificacion);
  await redis.rpush(`notif:pedido:${pedidoId}`, notificacion.id);
  await redis.zadd('notif:indice', Date.now(), notificacion.id);
  logger.info(
    { pedidoId, tipoEvento, notificacionId: notificacion.id },
    'notificacion guardada en Redis'
  );
  return { procesado: true, notificacionId: notificacion.id };
}

async function listar(redis, pagina, limite) {
  const pg = Math.max(1, Number(pagina) || 1);
  const lm = Math.min(100, Math.max(1, Number(limite) || 10));
  const total = await redis.zcard('notif:indice');
  const ids = await redis.zrevrange('notif:indice', (pg - 1) * lm, pg * lm - 1);
  const resultados = [];
  for (const id of ids) {
    const notif = await redis.hgetall(`notif:${id}`);
    if (notif && Object.keys(notif).length > 0) {
      resultados.push(notif);
    }
  }
  return { total, pagina: pg, limite: lm, resultados };
}

async function obtener(redis, id) {
  const notif = await redis.hgetall(`notif:${id}`);
  if (!notif || Object.keys(notif).length === 0) {
    return null;
  }
  return notif;
}

async function porPedido(redis, pedidoId) {
  const ids = await redis.lrange(`notif:pedido:${pedidoId}`, 0, -1);
  const resultados = [];
  for (const id of ids) {
    const notif = await redis.hgetall(`notif:${id}`);
    if (notif && Object.keys(notif).length > 0) {
      resultados.push(notif);
    }
  }
  return resultados;
}

module.exports = {
  CLAVE_IDEMPOTENCIA,
  construirNotificacion,
  procesarEvento,
  listar,
  obtener,
  porPedido,
};
