const express = require('express');
const redis = require('../redis');
const { listar, obtener, porPedido } = require('../notifLogic');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { pagina, limite } = req.query;
    return res.json(await listar(redis, pagina, limite));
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
    const notificaciones = await porPedido(redis, pedidoId);
    if (notificaciones.length === 0) {
      return res.status(404).json({ error: 'Sin notificaciones para este pedido' });
    }
    return res.json({ resultados: notificaciones });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const notificacion = await obtener(redis, req.params.id);
    if (!notificacion) {
      return res.status(404).json({ error: 'Notificacion no encontrada' });
    }
    return res.json(notificacion);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
