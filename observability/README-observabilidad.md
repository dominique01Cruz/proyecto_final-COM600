# Observabilidad en RapidFood

## Componentes

| Herramienta | URL | Que muestra |
|---|---|---|
| Prometheus | http://localhost:9090 | Metricas de los 5 servicios + gateway (scrape cada 5s) |
| Grafana | http://localhost:3000 (admin/admin) | Tablero "RapidFood - Salud" |
| Jaeger | http://localhost:16686 | Trazas distribuidas (3 saltos incluyendo RabbitMQ) |
| Elasticsearch | http://localhost:9200 | Indices de logs (solo perfil observability) |
| Kibana | http://localhost:5601 | Exploracion de logs (solo perfil observability) |
| Logstash | puerto 9600 | Pipeline file `/registros/*.log` -> ES `rapidfood-YYYY.MM.dd` |

## Metricas

Cada servicio expone:

- `/metrics` (Node) o `/actuator/prometheus` (Java, redirigido desde `/metrics`)
- `http_requests_total` — peticiones por metodo/ruta/estado/servicio
- `http_request_duration_seconds` — histograma de latencia
- `pedidos_creados_total` y `pedidos_confirmados_total` — metricas de negocio (ms-pedidos)
- `pedidos_confirmacion_seconds` — histograma creacion -> confirmacion (SLO)

## Tablero Grafana

El tablero **"RapidFood - Salud"** se aprovisiona automaticamente desde
`observability/grafana/dashboards/rapidfood-salud.json` con 4 paneles:

1. Peticiones por segundo por servicio
2. Latencia p50 / p95 / p99
3. Tasa de errores 5xx (con umbral visual en 5%)
4. Pedidos creados / confirmados por minuto

## Alertas (Prometheus)

Reglas en `observability/prometheus/reglas.yml`:

- **TasaDeErroresAlta** (critical): 5xx > 5% durante 2 minutos
- **SloIncumplido** (warning): <99% de pedidos confirmados en <2s (ventana 30d)

Ambas con `runbook_url` accionable.

## Trazas (OpenTelemetry + Jaeger)

Instrumentacion:

- Node: `@opentelemetry/sdk-node` + `@opentelemetry/auto-instrumentations-node`
  (HTTP, Express, pg, ioredis, amqplib, pino) en todos los servicios Node y el gateway.
- Java: `micrometer-tracing-bridge-otel` + `opentelemetry-exporter-otlp`
  (HTTP y RabbitMQ instrumentados automaticamente; trazas propagadas con W3C traceparent).

Como ver la traza completa de un pedido:

1. `docker compose up -d --build`
2. Crear un pedido con el flujo del README raiz.
3. Jaeger -> servicio `ms-pedidos` -> operacion POST /v1/pedidos.
4. La traza debe cruzar: gateway -> ms-pedidos -> (RabbitMQ pedido.creado) ->
   ms-pagos -> (RabbitMQ pago.aprobado) -> ms-pedidos.

## Logs JSON con trace_id

Todos los servicios escriben logs JSON (pino / logstash-logback-encoder) con
`trace_id` y `span_id` (MDC de OpenTelemetry), tanto a stdout como a
`/registros/<servicio>.log` (volumen compartido).

Ver logs en Kibana:

```bash
docker compose --profile observability up -d logstash kibana
# abrir http://localhost:5601 y crear index pattern rapidfood-*
```

## Collector opcional

`observability/opentelemetry/collector-config.yml` recibe OTLP y reenvia a
Jaeger. El stack por defecto exporta directo a Jaeger:4317; el collector sirve
si se quiere agregar sampling o exportadores adicionales.
