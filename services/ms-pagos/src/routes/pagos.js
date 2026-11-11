const express = require('express');
const { decidirAprobacion } = require('../pagoLogic');
const { registrarIdempotencia, guardarPago, listar, obtener, porPedido } = require('../pagosRepo');
const logger = require('../logger');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { pagina, limite } = req.query;
    return res.json(await listar(pagina, limite));
  } catch (err) {
    return next(err);
  }
});

router.get('/pedido/:pedidoId', async (req, res, next) => {
  try {
    const pedidoId = Number(req.params.pedidoId);
    if (!Number.isInteger(pedidoId) || pedidoId <= 0) {
      return res.status(400).json({ error: 'pedidoId invalido' });
    }
    const pagos = await porPedido(pedidoId);
    if (pagos.length === 0) {
      return res.status(404).json({ error: 'Sin pagos para este pedido' });
    }
    return res.json({ resultados: pagos });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'id invalido' });
    }
    const pago = await obtener(id);
    if (!pago) {
      return res.status(404).json({ error: 'Pago no encontrado' });
    }
    return res.json(pago);
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { pedidoId, monto } = req.body || {};
    const pid = Number(pedidoId);
    const valor = Number(monto);
    if (!Number.isInteger(pid) || pid <= 0) {
      return res.status(400).json({ error: 'pedidoId invalido' });
    }
    if (!Number.isFinite(valor) || valor <= 0) {
      return res.status(400).json({ error: 'monto invalido' });
    }
    const clave = `pedido:${pid}`;
    const registrada = await registrarIdempotencia(clave);
    if (!registrada) {
      return res.status(409).json({ error: 'Este pedido ya fue procesado' });
    }
    const decision = decidirAprobacion(clave);
    const pago = await guardarPago({
      pedidoId: pid,
      monto: valor,
      estado: decision.aprobado ? 'APROBADO' : 'RECHAZADO',
      motivoRechazo: decision.motivo,
    });
    logger.info({ pedidoId: pid, estado: pago.estado }, 'pago procesado por REST');
    return res.status(201).json(pago);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
