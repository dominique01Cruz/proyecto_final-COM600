const { NodeSDK } = require('@opentelemetry/sdk-node');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-grpc');

const sdk = new NodeSDK({
  serviceName: process.env.OTEL_SERVICE_NAME || 'ms-notificaciones',
  traceExporter: new OTLPTraceExporter(),
  instrumentations: [getNodeAutoInstrumentations()],
});

sdk.start();

['SIGTERM', 'SIGINT'].forEach((senial) => {
  process.on(senial, () => {
    sdk.shutdown().finally(() => process.exit(0));
  });
});

module.exports = sdk;
