const client = require('prom-client');

const register = new client.Registry();
client.collectDefaultMetrics({ register });

const SERVICE_NAME = process.env.OTEL_SERVICE_NAME || 'ms-notificaciones';

const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total de peticiones HTTP',
  labelNames: ['method', 'route', 'status', 'service'],
  registers: [register],
});

const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duracion de peticiones HTTP en segundos',
  labelNames: ['method', 'route', 'status', 'service'],
  buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10],
  registers: [register],
});

const notificacionesCreadasTotal = new client.Counter({
  name: 'notificaciones_creadas_total',
  help: 'Total de notificaciones creadas',
  labelNames: ['tipoEvento', 'service'],
  registers: [register],
});

function middlewareMetricas(req, res, next) {
  const fin = httpRequestDuration.startTimer({ method: req.method, service: SERVICE_NAME });
  const route = req.originalUrl || 'desconocida';
  res.on('finish', () => {
    const etiquetas = {
      method: req.method,
      route,
      status: String(res.statusCode),
      service: SERVICE_NAME,
    };
    httpRequestsTotal.inc(etiquetas);
    fin(etiquetas);
  });
  next();
}

async function exporter(req, res) {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
}

module.exports = { register, middlewareMetricas, exporter, notificacionesCreadasTotal };
