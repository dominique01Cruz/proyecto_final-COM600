# ADR-002: GraphQL BFF en el gateway

## Estado
Aceptado

## Contexto
El frontend necesita componer datos de varios servicios en una sola pantalla:
el detalle de un pedido incluye datos del pedido (ms-pedidos), del cliente
(ms-clientes) y del restaurante (ms-restaurantes). Hacer 3+ llamadas REST desde
el navegador genera latencia, over-fetching y logica de composicion en el cliente.
Ademas, listar N pedidos con su cliente/restaurante provoca N+1 consultas.

## Decision
Implementar un **BFF GraphQL con Apollo Server 4** en `gateway/`:
- `Query.pedidoConDetalle(id)` combina ms-pedidos + ms-clientes + ms-restaurantes.
- `Mutation.crearPedido` y `Mutation.cancelarPedido` delegan en ms-pedidos.
- **DataLoader** agrupa los ids de clientes/restaurantes y hace UNA peticion por
  lote (`?ids=1,2,3`), eliminando el N+1.
- Contexto por request con validacion JWT RS256 (mismo token que REST).

## Consecuencias
- Una sola peticion HTTP del frontend por pantalla; el BFF orquesta los servicios.
- El contrato GraphQL es flexible para el frontend (evita over-fetching).
- La seguridad se centraliza en el contexto del gateway (UNAUTHORIZED si no hay
  token valido).
- Coste: el gateway es un punto adicional a monitorear/escalar y anade un salto
  de red (mitigado con DataLoader y cache por request).

## Alternativas descartadas
- REST aggregation en el frontend: N+1 en el navegador y logica dispersa.
- Apollo Federation: valido pero innecesario para el alcance del curso (5 servicios,
  3 presentaciones); el BFF con DataLoader cumple el requisito de forma simple.
