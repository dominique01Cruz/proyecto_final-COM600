# Jaeger en RapidFood

Se usa `jaegertracing/all-in-one:1.57.0` (definido en `docker-compose.infra.yml`)
con `COLLECTOR_OTLP_ENABLED=true`, por lo que acepta trazas OTLP gRPC en el
puerto **4317** sin configuracion adicional.

## Ver trazas

1. Levantar el sistema: `docker compose up -d --build`
2. Crear un pedido (ver README raiz, prueba end-to-end)
3. Abrir http://localhost:16686
4. Seleccionar el servicio `ms-pedidos`, `ms-pagos` o `gateway`
5. Buscar la traza del pedido: debe mostrar 3 saltos
   (gateway -> ms-pedidos -> RabbitMQ -> ms-pagos -> RabbitMQ -> ms-pedidos)

## Nota

- La imagen all-in-one no incluye shell, por lo que no tiene healthcheck en
  docker compose (el resto de servicios envian trazas de forma fire-and-forget).
- El Collector OpenTelemetry (`observability/opentelemetry/collector-config.yml`)
  es opcional: los servicios exportan directo a Jaeger por `OTEL_EXPORTER_OTLP_ENDPOINT`.
