# Arquitectura - RapidFood

## 1. Dominio

RapidFood es una plataforma de pedidos de comida rapida. Un **cliente** explora
restaurantes y menus, arma un carrito y crea un pedido. El sistema valida que el
cliente exista y que el restaurante tenga stock, procesa el pago de forma
asincronica (80% aprobado / 20% rechazado) y notifica al cliente. Un
**restaurante** gestiona su menu y el ciclo de preparacion; un **admin** supervisa
metricas y usuarios.

Roles: `cliente`, `restaurante`, `admin`.

## 2. Contextos delimitados

| Contexto | Responsabilidad | Microservicio |
|---|---|---|
| Identidad | Registro, login, roles, JWT | ms-clientes |
| Catalogo | Restaurantes, menus, stock | ms-restaurantes |
| Pedidos | Ciclo de vida del pedido (saga) | ms-pedidos |
| Pagos | Autorizacion simulada del cobro | ms-pagos |
| Notificaciones | Avisos por evento | ms-notificaciones |
| Experiencia | BFF GraphQL + SPA | gateway + frontend |

## 3. Microservicios

| Servicio | Stack | BD | Puerto | gRPC |
|---|---|---|---|---|
| ms-clientes | Node 20 + Express | PostgreSQL 16 | 3001 | 50051 (servidor) |
| ms-restaurantes | Node 20 + NestJS | MongoDB 7 | 3002 | 50052 (servidor) |
| ms-pedidos | Java 21 + Spring Boot 3.2 | PostgreSQL 16 | 3003 | cliente 50051/50052 |
| ms-pagos | Node 20 + Express | PostgreSQL 16 | 3004 | - |
| ms-notificaciones | Node 20 + Express | Redis 7 | 3005 | - |
| gateway | Node 20 + Apollo Server 4 | - | 4000 | - |
| frontend | React 18 + Vite | - | 5173 | - |

## 4. Esquemas de BD

### PostgreSQL - `clientes` (ms-clientes)
```
clientes(id BIGSERIAL PK, nombre, email UNIQUE, password_hash, rol, direccion, created_at)
```

### PostgreSQL - `pedidos` + `idempotency_keys` (ms-pedidos)
```
pedidos(id BIGSERIAL PK, cliente_id, restaurante_id, items JSONB, total NUMERIC(12,2),
        estado VARCHAR(20), created_at, updated_at)
indices: idx_pedidos_estado, idx_pedidos_cliente_id, idx_pedidos_restaurante_id
idempotency_keys(clave VARCHAR PK, procesado_en TIMESTAMPTZ)
```

### PostgreSQL - `pagos` + `idempotency_keys` (ms-pagos)
```
pagos(id BIGSERIAL PK, pedido_id BIGINT UNIQUE, monto NUMERIC(12,2), estado,
      motivo_rechazo, created_at)
indices: idx_pagos_pedido_id, idx_pagos_estado
idempotency_keys(clave VARCHAR PK, procesado_en TIMESTAMPTZ)
```

### MongoDB - `restaurantes` (ms-restaurantes)
```
restaurantes {
  _id: ObjectId, nombre, ciudad (index), cocina (index), descripcion,
  activo: boolean,
  menu: [ { _id, nombre, precio, stock, disponible, descripcion } ],
  createdAt, updatedAt
}
seed: 10.000 documentos, 2-5 productos por restaurante
```

### Redis - notificaciones (ms-notificaciones)
```
notif:<uuid>            HASH  (notificacion)
notif:pedido:<pedidoId> LIST  (ids de notificaciones)
notif:indice            ZSET  (score=timestamp, member=id) -> paginacion
notif:<pedidoId>:<tipoEvento> STRING (SET NX idempotencia)
```

## 5. Flujo de la saga de pedidos

```
Cliente -> POST /api/pedidos/v1/pedidos
  1. ms-pedidos valida cliente  --gRPC (500ms, CB+retry)--> ms-clientes
  2. ms-pedidos valida stock    --gRPC (500ms, CB+retry)--> ms-restaurantes
  3. ms-pedidos guarda pedido PENDIENTE (PostgreSQL)
  4. ms-pedidos publica pedido.creado (exchange topic rapidfood.events)
       |-> ms-pagos consume: idempotencia -> pago simulado -> guarda pago
       |     publica pago.aprobado (80%) o pago.rechazado (20%)
       |-> ms-notificaciones consume: guarda notificacion en Redis
  5. ms-pedidos consume pago.aprobado/rechazado:
       aprobado  -> estado CONFIRMADO -> publica pedido.confirmado
       rechazado -> estado CANCELADO  -> publica pedido.cancelado
  6. ms-notificaciones consume pedido.confirmado -> nueva notificacion
```

Compensaciones: si la validacion gRPC falla (deadline/circuito abierto) no se crea
el pedido (409/503). Si el pago se rechaza, el pedido pasa a CANCELADO. Si el
consumidor falla, el mensaje se reintenta hasta 3 veces y cae a la DLQ.

## 6. Decisiones de comunicacion

| Ruta | Protocolo | Justificacion |
|---|---|---|
| Frontend -> NGINX | HTTPS/HTTP | Puerta unica, TLS en Ingress |
| Frontend -> Gateway | GraphQL | BFF: composicion de 3 servicios, DataLoader |
| Gateway -> servicios | REST | Reuso de APIs documentadas con OpenAPI |
| ms-pedidos -> ms-clientes/restaurantes | gRPC | Contrato tipado, deadline 500ms, alta concurrencia |
| Saga | RabbitMQ topic | 1 evento con 2 consumidores + DLQ + idempotencia |
| Metricas | Prometheus/PromQL | Estándar de facto, tablero Grafana |
| Trazas | OTLP -> Jaeger | Propagacion W3C entre HTTP y RabbitMQ |
| Logs | JSON -> Logstash -> ES -> Kibana | Correlacion por trace_id |

## 7. Resiliencia

- Deadline gRPC 500ms en todas las llamadas de ms-pedidos.
- Circuit breaker: Resilience4j (Java) y opossum (Node, timeout 500ms).
- Retry exponencial con jitter (Resilience4j) solo en errores gRPC.
- Reintentos acotados de mensajes (3) y DLQ por consumidor.
- Pools de conexion acotados (Hikari 20, pg 10) y paginacion con limite maximo 100.

## 8. Observabilidad

- Metricas Prometheus en los 6 servicios de aplicacion (`http_requests_total`,
  `http_request_duration_seconds`) + metricas de negocio
  (`pedidos_creados_total`, `pedidos_confirmados_total`,
  `pedidos_confirmacion_seconds`).
- Trazas OpenTelemetry con 3 saltos incluyendo RabbitMQ.
- Alertas: `TasaDeErroresAlta` (5xx > 5% 2m) y `SloIncumplido`
  (<99% de pedidos confirmados en <2s, ventana 30d).

## 9. Seguridad

- JWT RS256 con iss/aud/exp; claves fuera del repo (volumen/secret).
- bcrypt cost 12.
- Middleware de roles en cada servicio (401/403).
- NGINX/Ingress como unica puerta, HTTPS en Ingress.
- Modelo de amenazas OWASP API Top 10 (6 amenazas) en
  `security/modelo-amenazas-owasp.md`.
