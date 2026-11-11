import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import * as client from 'prom-client';

export const register = new client.Registry();
client.collectDefaultMetrics({ register });

export const SERVICE_NAME = process.env.OTEL_SERVICE_NAME || 'ms-restaurantes';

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

@Injectable()
export class MetricsMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const fin = httpRequestDuration.startTimer({ method: req.method, service: SERVICE_NAME });
    res.on('finish', () => {
      const etiquetas = {
        method: req.method,
        route: req.originalUrl || 'desconocida',
        status: String(res.statusCode),
        service: SERVICE_NAME,
      };
      httpRequestsTotal.inc(etiquetas);
      fin(etiquetas);
    });
    next();
  }
}
