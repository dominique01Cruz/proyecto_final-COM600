# RapidFood

Sistema de pedidos de comida rapida basado en microservicios.
Proyecto final — COM-600 Microservicios.

## Arquitectura (contexto)

```mermaid
C4Context
    title RapidFood - Contexto

    Person(cliente, "Cliente", "Pide comida por la app")
    Person(restaurante, "Restaurante", "Gestiona menu y pedidos")
    Person(admin, "Admin", "Supervisa la plataforma")

    System(rapidfood, "RapidFood", "Pedidos de comida rapida")

    System_Ext(pasarela, "Pasarela de pagos (simulada)", "80% aprobado / 20% rechazado")

    Rel(cliente, rapidfood, "Crea pedidos / consulta estado", "HTTPS/GraphQL")
    Rel(restaurante, rapidfood, "Gestiona menu y pedidos", "HTTPS/REST")
    Rel(admin, rapidfood, "Metricas y supervision", "HTTPS/Prometheus")
    Rel(rapidfood, pasarela, "Autoriza cobros", "RabbitMQ")
```

## Requisitos

- Docker 24+ y Docker Compose v2.20+ (el proyecto usa `include:`)
- 8 GB de RAM minimo (10 GB si se activa la pila ELK)
- Puertos libres: 80, 3000-3005, 4000, 5173, 5432, 5672, 6379, 9090, 9200, 9600, 15672, 16686, 27017, 4317, 5601

## Arranque rapido

```bash
# (Opcional) personalizar variables
cp .env.example .env        # Windows: copy .env.example .env

# 1) Solo infraestructura: PostgreSQL, MongoDB, Redis, RabbitMQ, NGINX, Prometheus, Grafana, Jaeger
docker compose -f docker-compose.infra.yml up -d

# 2) Todo el sistema: 5 microservicios + gateway + frontend + infraestructura
docker compose up -d --build

# 3) Todo + pila ELK (Elasticsearch, Logstash, Kibana)
docker compose --profile observability up -d --build
```

La primera construccion descarga imagenes base y dependencias (Maven en ms-pedidos
tarda varios minutos). Verificar estado:

```bash
docker compose ps
```

## Servicios y puertos

| Servicio | Tecnologia | Puerto | Via NGINX |
|---|---|---|---|
| ms-clientes | Node 20 + Express + PostgreSQL 16 | 3001 (+ gRPC 50051) | `/api/clientes` |
| ms-restaurantes | Node 20 + NestJS + MongoDB 7 | 3002 (+ gRPC 50052) | `/api/restaurantes` |
| ms-pedidos | Java 21 + Spring Boot 3.2 + PostgreSQL 16 | 3003 | `/api/pedidos` |
| ms-pagos | Node 20 + Express + PostgreSQL 16 | 3004 | `/api/pagos` |
| ms-notificaciones | Node 20 + Express + Redis 7 | 3005 | `/api/notificaciones` |
| gateway | Apollo Server 4 (GraphQL) | 4000 | `/graphql` |
| frontend | React 18 + Vite | 5173 | `/` |
| NGINX | Proxy unico | 80 | — |
| PostgreSQL 16 | BD relacional | 5432 | — |
| MongoDB 7 | BD NoSQL | 27017 | — |
| Redis 7 | Cache/notificaciones | 6379 | — |
| RabbitMQ 3.13 | Mensajeria (management: 15672) | 5672 | — |
| Prometheus | Metricas | 9090 | `/prometheus` |
| Grafana | Tableros | 3000 | — |
| Jaeger | Trazas | 16686 | — |
| Elasticsearch / Logstash / Kibana | Logs (perfil `observability`) | 9200 / 9600 / 5601 | — |

Swagger UI de cada servicio REST: `/api/clientes/docs`, `/api/restaurantes/docs`,
`/api/pedidos/docs`, `/api/pagos/docs`, `/api/notificaciones/docs`.

## Credenciales demo (creadas por el seed de ms-clientes)

| Rol | Email | Contrasena |
|---|---|---|
| cliente | cliente@rapidfood.com | RapidFood123! |
| restaurante | restaurante@rapidfood.com | RapidFood123! |
| admin | admin@rapidfood.com | RapidFood123! |

## Prueba end-to-end (bash)

```bash
# 1. Login (cliente demo) -> JWT RS256
TOKEN=$(curl -s -X POST http://localhost/api/clientes/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"cliente@rapidfood.com","password":"RapidFood123!"}' \
  | jq -r .accessToken)

# 2. Listar restaurantes (paginado + filtros)
curl -s "http://localhost/api/restaurantes/v1/restaurantes?pagina=1&limite=3" | jq

# 3. Crear un pedido (usar un restauranteId real del paso 2)
curl -s -X POST http://localhost/api/pedidos/v1/pedidos \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"restauranteId":"<id-del-paso-2>","items":[{"producto":"Hamburguesa Clasica","cantidad":2,"precioUnitario":25.5}],"total":51.0}' | jq

# 4. Consulta GraphQL combinada (ms-pedidos + ms-clientes + ms-restaurantes)
curl -s -X POST http://localhost/graphql \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"query":"{ pedidoConDetalle(id: 1) { id estado total cliente { nombre email } restaurante { nombre ciudad } } }"}' | jq

# 5. Mutacion GraphQL: cancelar pedido
curl -s -X POST http://localhost/graphql \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"query":"mutation { cancelarPedido(id: 1) { id estado } }"}' | jq

# 6. Notificaciones del pedido (consumidor RabbitMQ -> Redis)
curl -s "http://localhost/api/notificaciones/v1/notificaciones/pedido/1" | jq
```

Equivalente en PowerShell:

```powershell
$login = Invoke-RestMethod -Method Post -Uri "http://localhost/api/clientes/v1/auth/login" `
  -ContentType "application/json" -Body '{"email":"cliente@rapidfood.com","password":"RapidFood123!"}'
$token = $login.accessToken
Invoke-RestMethod -Uri "http://localhost/api/pedidos/v1/pedidos" `
  -Headers @{ Authorization = "Bearer $token" }
```

## Observabilidad

- Prometheus: http://localhost:9090 (scrape cada 5s a los 5 servicios + gateway)
- Grafana: http://localhost:3000 (usuario/clave de `.env`, default `admin`/`admin`; tablero "RapidFood - Salud")
- Jaeger: http://localhost:16686 (traza completa: pedido -> RabbitMQ -> pago -> confirmacion)
- Kibana: http://localhost:5601 (solo con `--profile observability`)

## Estructura

```
rapidfood/
├── docker-compose.yml           # sistema completo (incluye docker-compose.infra.yml)
├── docker-compose.infra.yml     # solo infraestructura
├── nginx/nginx.conf             # puerta de entrada unica
├── services/                    # los 5 microservicios
├── gateway/                     # Apollo Server 4
├── frontend/                    # React 18 + Vite
├── observability/               # Prometheus, Grafana, Jaeger, Logstash
├── security/                    # JWT RS256, bcrypt, modelo de amenazas
├── .github/workflows/           # CI/CD por servicio
├── infra/                       # Helm + Argo CD + kind
├── tests/jmeter/                # pruebas de carga
└── docs/                        # ADRs, C4, arquitectura, informes
```

## Documentacion

- `docs/arquitectura.md` — dominio, contextos, saga de pedidos
- `docs/adr/` — decisiones de arquitectura (REST vs gRPC, GraphQL BFF, RabbitMQ vs Kafka)
- `docs/c4-contexto.mmd` / `docs/c4-contenedores.mmd` — diagramas C4
- `docs/k8s-deploy.md` — despliegue en kind con Helm + Argo CD
- `docs/ci-cd.md` — estrategia de branching y pipelines

## Solucion de problemas

- **Puertos ocupados**: detener otros servicios locales en 5432/80/9090 antes de levantar.
  Si el puerto 80 del host esta ocupado, definir `NGINX_PORT=8080` en `.env`.
- **ELK consume mucha RAM**: solo se activa con `--profile observability`; para apagarlo
  `docker compose --profile observability down`.
- **ms-pedidos tarda en arrancar**: la primera vez ejecuta Flyway y conecta gRPC; el
  healthcheck tiene `start_period: 60s`.
- **JWT no valida**: las claves se generan solas en el volumen `jwt_keys`; si hay
  conflictos, `docker compose down -v && docker compose up -d --build`.
