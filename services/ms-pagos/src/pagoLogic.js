function hashSimple(cadena) {
  let hash = 0;
  for (let i = 0; i < cadena.length; i += 1) {
    hash = (hash * 31 + cadena.charCodeAt(i)) % 1000000007;
  }
  return hash;
}

const MOTIVOS_RECHAZO = [
  'fondos insuficientes',
  'tarjeta vencida',
  'emisor no autorizo la transaccion',
  'limite de credito excedido',
];

function decidirAprobacion(semilla) {
  const hash = hashSimple(String(semilla));
  const aprobado = hash % 100 < 80;
  return {
    aprobado,
    motivo: aprobado ? null : MOTIVOS_RECHAZO[hash % MOTIVOS_RECHAZO.length],
  };
}

async function procesarPedidoCreado(evento, deps) {
  const pedidoId = Number(evento.pedidoId);
  if (!Number.isInteger(pedidoId) || pedidoId <= 0) {
    throw new Error('pedidoId invalido en el evento');
  }
  const clave = `pedido:${pedidoId}`;
  const registrada = await deps.registrarIdempotencia(clave);
  if (!registrada) {
    return { procesado: false, motivo: 'evento duplicado descartado' };
  }
  const decision = decidirAprobacion(clave);
  const monto = Number(evento.total) || 0;
  const pago = {
    pedidoId,
    monto,
    estado: decision.aprobado ? 'APROBADO' : 'RECHAZADO',
    motivoRechazo: decision.motivo,
  };
  await deps.guardarPago(pago);
  await deps.publicar(decision.aprobado ? 'pago.aprobado' : 'pago.rechazado', {
    eventoId: `pago:${pedidoId}`,
    pedidoId,
    monto,
    estado: pago.estado,
    motivo: decision.motivo,
  });
  return { procesado: true, estado: pago.estado };
}

function construirPagina(filas, total, pagina, limite) {
  return {
    total,
    pagina,
    limite,
    totalPaginas: Math.ceil(total / limite),
    resultados: filas,
  };
}

module.exports = { decidirAprobacion, procesarPedidoCreado, construirPagina, hashSimple };
