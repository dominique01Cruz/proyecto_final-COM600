# Frontend RapidFood (React 18 + Vite)

SPA que consume el Gateway GraphQL (`/graphql`) y REST (`/api/*`) a traves de NGINX.
El tablero admin consulta Prometheus (`/prometheus`).

## Credenciales demo

| Rol | Email | Contrasena |
|---|---|---|
| cliente | cliente@rapidfood.com | RapidFood123! |
| restaurante | restaurante@rapidfood.com | RapidFood123! |
| admin | admin@rapidfood.com | RapidFood123! |

## Vistas

- `/login` — autenticacion JWT RS256 contra ms-clientes
- `/cliente` — catalogo (GraphQL: restaurantes + mutacion crearPedido)
- `/cliente/pedidos` — pedidos del cliente con polling 5s (GraphQL)
- `/restaurante` — gestion de menu (REST `/api/restaurantes`)
- `/restaurante/pedidos` — pedidos entrantes y cambio de estado (REST `/api/pedidos`)
- `/admin` — metricas de negocio desde Prometheus

## Desarrollo local

```bash
npm install
npm run dev   # http://localhost:5173 con proxy a NGINX en :80
```

## Construccion

```bash
npm run build
```
