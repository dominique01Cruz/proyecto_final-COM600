# Gateway GraphQL (BFF) de RapidFood

Apollo Server 4 + DataLoader. Consulta combinada de 3 microservicios
(ms-pedidos + ms-clientes + ms-restaurantes) sin N+1.

## Consulta combinada de 3 servicios

```graphql
query PedidoCompleto($id: ID!) {
  pedidoConDetalle(id: $id) {
    id
    estado
    total
    items { producto cantidad precioUnitario }
    cliente { nombre email rol }
    restaurante { nombre ciudad cocina }
  }
}
```

```bash
curl -s -X POST http://localhost/graphql \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"query":"{ pedidoConDetalle(id: 1) { id estado total cliente { nombre } restaurante { nombre } } }"}'
```

## Mutaciones

```graphql
mutation Crear($input: CrearPedidoInput!) {
  crearPedido(input: $input) { id estado total }
}
# variables: {"input": {"restauranteId": "ID_DE_MONGO", "items": [{"producto": "Hamburguesa Clasica", "cantidad": 1, "precioUnitario": 25.5}], "total": 25.5}}

mutation Cancelar($id: ID!) {
  cancelarPedido(id: $id) { id estado }
}
```

## DataLoader (evita N+1)

`clientePorId` y `restaurantePorId` agrupan ids y hacen UNA peticion por lote
(`GET /v1/clientes?ids=1,2,3` y `GET /v1/restaurantes?ids=...`).

## Endpoints

- `/graphql` — API GraphQL
- `/health` — salud
- `/metrics` — metricas Prometheus
