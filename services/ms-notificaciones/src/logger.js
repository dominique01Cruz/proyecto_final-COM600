const pino = require('pino');
const fs = require('fs');
const path = require('path');

const logDir = process.env.LOG_DIR || path.join(__dirname, '..', 'logs');
const destinos = [pino.destination(1)];
try {
  if (fs.existsSync(logDir) && fs.statSync(logDir).isDirectory()) {
    destinos.push(
      pino.destination(path.join(logDir, `${process.env.OTEL_SERVICE_NAME || 'app'}.log`))
    );
  }
} catch {
  // solo stdout
}

const logger = pino(
  {
    level: process.env.LOG_LEVEL || 'info',
    base: { service: process.env.OTEL_SERVICE_NAME || 'ms-notificaciones' },
  },
  pino.multistream(destinos)
);

module.exports = logger;
