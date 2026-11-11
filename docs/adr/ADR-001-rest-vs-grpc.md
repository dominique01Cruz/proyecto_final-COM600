# ADR-001: REST para la API publica vs gRPC para validaciones internas

## Estado
Aceptado

## Contexto
RapidFood expone 5 microservicios a un frontend React y consume validaciones
entre servicios. La saga de creacion de pedido requiere validar cliente
(ms-clientes) y stock (ms-restaurantes) con latencia baja y comportamiento
predecible bajo 5.000 usuarios concurrentes.

## Decision
- **REST + OpenAPI 3.0** para la API que consume el frontend y cualquier cliente
  externo (CRUD, paginacion, filtros, Swagger UI en `/docs` de cada servicio).
- **gRPC** (contrato `.proto`) para llamadas internas síncronas desde ms-pedidos
  hacia ms-clientes (ValidarCliente) y ms-restaurantes (ValidarStock) con
  deadline de 500 ms, codigos de estado gRPC y resiliencia (Resilience4j).

## Consecuencias
- REST facilita la integracion con el frontend, herramientas (curl, Postman) y la
  documentacion OpenAPI exigida.
- gRPC aporta contrato binario tipado, menor overhead y deadline nativo en la ruta
  critica de alta concurrencia.
- Coste: dos estilos de comunicacion y mantenimiento del `.proto` (tambien
  replicado como contrato entre los 3 servicios que participan).
- El frontend no habla gRPC directamente: lo hace el gateway/ms-pedidos.

## Alternativas descartadas
- Solo REST interno: sin deadline ni validacion de esquema tan estricta; mayor
  payload y menos control de latencia.
- Solo gRPC: mala ergonomia para navegadores y para la documentacion OpenAPI
  solicitada por el docente.
