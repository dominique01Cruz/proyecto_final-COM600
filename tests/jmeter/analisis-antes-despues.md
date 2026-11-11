# Analisis antes / despues de optimizacion (plantilla)

Completar con los resultados reales de las corridas JMeter.

## Configuracion de la prueba

- Usuarios concurrentes: 5.000
- Ramp-up: 60 s
- Iteraciones por usuario: 10
- Total de peticiones: 50.000
- Endpoint: POST /api/pedidos/v1/pedidos via NGINX
- Hardware: (CPU / RAM del equipo o cluster)

## Metricas - ANTES de optimizar

| Metrica | Valor |
|---|---|
| Throughput (req/s) | |
| Latencia p50 (ms) | |
| Latencia p95 (ms) | |
| Latencia p99 (ms) | |
| % errores | |
| Peticiones que superan 2000 ms | |

## Optimizaciones aplicadas

- Pool de conexiones Hikari ajustado (maximum-pool-size=20, connection-timeout=3000)
- Indices en `pedidos(estado)`, `pedidos(cliente_id)`, `pedidos(restaurante_id)`
- gRPC con deadline 500ms + circuit breaker + retry con jitter
- HPA de ms-pedidos (2-10 replicas al 50% CPU) en Kubernetes
- Paginacion con limite maximo 100 en todos los listados
- RabbitMQ con prefetch acotado y consumidores idempotentes

## Metricas - DESPUES de optimizar

| Metrica | Valor |
|---|---|
| Throughput (req/s) | |
| Latencia p50 (ms) | |
| Latencia p95 (ms) | |
| Latencia p99 (ms) | |
| % errores | |
| Peticiones que superan 2000 ms | |

## Conclusiones

- Comparacion p95 antes/despues:
- Comparacion % errores antes/despues:
- Cumple SLO (99% de pedidos confirmados en <2s): si / no
- Evidencia Grafana: (captura del tablero)
- Evidencia Jaeger: (captura de traza con latencia de cada salto)
