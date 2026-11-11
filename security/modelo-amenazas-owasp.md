# Modelo de amenazas - OWASP API Security Top 10

6 amenazas del OWASP API Top 10 con su contramedida implementada en RapidFood.

## API1 - Broken Object Level Authorization (BOLA)

- **Amenaza**: un cliente consulta/cancela pedidos de otro cliente (GET /v1/pedidos/123 ajeno).
- **Contramedida**: `PedidoService.cancelar` verifica duenio (`clienteId` del JWT vs `pedido.clienteId`) o rol admin; `GET /v1/clientes/:id` solo permite admin o el propio id; el BFF valida el JWT en cada resolver (`exigirUsuario`).

## API2 - Broken Authentication

- **Amenaza**: tokens debiles, firmas predecibles, JWT sin validacion.
- **Contramedida**: JWT **RS256** con par de claves fuera del repo (volumen `jwt_keys` / `security/generate-keys.sh`); validacion de firma + `exp` + `iss` + `aud` en todos los servicios; bcrypt **cost 12** para contrasenas; refresh token con claim `tipo=refresh` que no sirve como access token.

## API3 - Broken Object Property Level Authorization / Excessive Data Exposure

- **Amenaza**: exponer `password_hash` u otros campos internos en respuestas.
- **Contramedida**: `sanitizarCliente` (ms-clientes) filtra los campos publicos; las respuestas REST y GraphQL solo mapean campos del esquema publico.

## API4 - Lack of Resources and Rate Limiting / Consumo desmedido

- **Amenaza**: un servicio caido derriba ms-pedidos en cadena; llamadas sin tope.
- **Contramedida**: deadline gRPC 500ms; circuit breaker (Resilience4j en Java, opossum en ms-pagos con timeout 500ms) + retry exponencial con jitter; paginacion con `limite` maximo 100 en todos los listados; limites de pool de conexiones (Hikari max 20, pg max 10).

## API5 - Broken Function Level Authorization

- **Amenaza**: un cliente invoca endpoints administrativos (POST /v1/restaurantes, PATCH estado, etc.).
- **Contramedida**: middleware de roles por endpoint — `exigirRoles` (401/403) en ms-clientes; `RolesGuard` con `@Roles('admin','restaurante')` en NestJS; `exigirRoles` en PedidoController; SecurityFilterChain con `anyRequest().authenticated()` en ms-pedidos.

## API8 - Injection

- **Amenaza**: SQL injection en filtros; NoSQL injection en MongoDB.
- **Contramedida**: consultas parametrizadas en todos los servicios PostgreSQL (`$1`, `?`); validacion de tipos antes de consultar (`Number.isInteger`); Mongoose con esquemas tipados (sin evaluacion de operadores) y filtros con valores escapados por el driver; validacion de ObjectId (`Types.ObjectId.isValid`).

## Otras defensas

- NGINX como unica puerta de entrada (los servicios no se exponen en produccion).
- HTTPS en Ingress (TLS self-signed/cert-manager en kind).
- SBOM CycloneDX + escaneo Trivy en CI (bloquea CRITICAL).
- `.env.example` en cada servicio; nunca secretos reales en el repo.
