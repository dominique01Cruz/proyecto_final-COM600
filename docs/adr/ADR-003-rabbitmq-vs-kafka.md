# ADR-003: RabbitMQ (topic) vs Kafka para mensajeria

## Estado
Aceptado

## Contexto
La saga de pedidos necesita eventos asincronicos: `pedido.creado` (2 consumidores:
ms-pagos y ms-notificaciones), `pago.aprobado` / `pago.rechazado` (consumido por
ms-pedidos) y `pedido.confirmado` (consumido por ms-notificaciones). El proyecto
es academico, corre en una sola maquina con Docker Compose y Kubernetes (kind),
y requiere DLQ e idempotencia.

## Decision
Usar **RabbitMQ 3.13 con exchange de tipo topic**:
- Exchange `rapidfood.events` con routing keys jerarquicas
  (`pedido.*`, `pago.*`).
- Un exchange `rapidfood.dlx` + colas DLQ por consumidor
  (`pagos.dlq`, `pedidos.dlq`, `notificaciones.dlq`).
- Ack manual, reintentos acotados (3) y luego DLQ.
- Idempotencia: tabla `idempotency_keys` en PostgreSQL (ms-pagos/ms-pedidos) y
  `SET NX` en Redis (ms-notificaciones).

## Consecuencias
- Enrutamiento por patrones (topic) cubre exactamente el requisito de 1 evento
  con 2 consumidores sin fan-out manual.
- DLQ nativa y management UI (puerto 15672) facilitan la demo de la presentacion.
- Bajo consumo de recursos (adecuado para kind/8 GB).
- Coste: no hay retencion de log de eventos a largo plazo ni replay masivo como
  Kafka; si se necesitara auditoria/replay de alto volumen se migraria a Kafka.

## Alternativas descartadas
- Kafka: excelente para streaming de alto volumen y replay, pero mayor coste
  operativo (Zookeeper/KRaft, particiones) innecesario para este alcance.
- SQS/SNS: dependencia cloud, fuera de un entorno local reproducible con Docker.
