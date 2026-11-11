# Matriz de roles - RapidFood

| Operacion | cliente | restaurante | admin |
|---|---|---|---|
| Registrarse / iniciar sesion | si | si | si |
| Ver catalogo de restaurantes | si | si | si |
| Ver menu de un restaurante | si | si | si |
| Crear pedido | si (el suyo) | no | si |
| Ver sus pedidos | si (los suyos) | no | si (todos) |
| Ver pedidos entrantes del restaurante | no | si | si |
| Cambiar estado de pedido (CONFIRMADO -> EN_PREPARACION -> ENTREGADO) | no | si | si |
| Cancelar pedido | si (solo suyo) | no | si |
| Gestionar menu de restaurante | no | si | si |
| Crear/editar/eliminar restaurantes | no | no | si |
| Listar clientes (admin API) | no | no | si |
| Ver metricas de negocio | no | no | si |

## Implementacion

- ms-clientes: `middlewareAutenticacion` (401) + `exigirRoles` (403) - src/auth.js
- ms-restaurantes: `JwtAuthGuard` (401) + `RolesGuard` + `@Roles(...)` (403)
- ms-pedidos: `JwtAuthFilter` (401 via SecurityConfig) + `exigirRoles` en PedidoController (403)
- gateway: `verificarUsuario` + `exigirUsuario` (GraphQLError UNAUTHORIZED)

## Reglas transversales

- 401 sin token o token invalido/expirado/firma incorrecta.
- 403 con token valido pero rol insuficiente o recurso ajeno.
- Un cliente solo ve/cancela sus propios pedidos (verificacion de duenio en ms-pedidos).
- Un cliente solo ve sus propios datos en GET /v1/clientes/:id.
