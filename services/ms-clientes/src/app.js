const express = require('express');
const pinoHttp = require('pino-http');
const logger = require('./logger');
const { pool } = require('./db');
const { middlewareMetricas, exporter } = require('./metrics');

function crearApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));
  app.use(pinoHttp({ logger }));
  app.use(middlewareMetricas);

  app.get('/', (_req, res) =>
    res.json({
      servicio: 'ms-clientes',
      version: '1.0.0',
      docs: '/docs',
      salud: '/health',
      metricas: '/metrics',
    })
  );

  app.get('/health', async (_req, res) => {
    try {
      await pool.query('SELECT 1');
      return res.json({ status: 'ok', baseDeDatos: 'ok' });
    } catch {
      return res.status(503).json({ status: 'error', baseDeDatos: 'no disponible' });
    }
  });

  app.get('/metrics', exporter);

  require('./swagger')(app);

  app.use('/v1/auth', require('./routes/auth'));
  app.use('/v1/clientes', require('./routes/clientes'));

  app.use((_req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    logger.error({ err: err.message, stack: err.stack }, 'error no controlado');
    return res.status(500).json({ error: 'Error interno del servidor' });
  });

  return app;
}

module.exports = { crearApp };
