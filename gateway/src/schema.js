const typeDefs = `#graphql
  type Cliente {
    id: ID!
    nombre: String!
    email: String!
    rol: String!
  }

  type Producto {
    id: ID
    nombre: String!
    precio: Float!
    stock: Int
    disponible: Boolean
  }

  type Restaurante {
    id: ID!
    nombre: String!
    ciudad: String!
    cocina: String!
    descripcion: String
    menu: [Producto]
  }

  type ItemPedido {
    producto: String!
    cantidad: Int!
    precioUnitario: Float!
  }

  type Pedido {
    id: ID!
    clienteId: ID!
    restauranteId: ID!
    items: [ItemPedido]!
    total: Float!
    estado: String!
    createdAt: String
  }

  type PedidoConDetalle {
    id: ID!
    estado: String!
    total: Float!
    items: [ItemPedido]!
    createdAt: String
    cliente: Cliente
    restaurante: Restaurante
  }

  type PaginaRestaurantes {
    total: Int!
    pagina: Int!
    limite: Int!
    resultados: [Restaurante]!
  }

  input ItemPedidoInput {
    producto: String!
    cantidad: Int!
    precioUnitario: Float!
  }

  input CrearPedidoInput {
    restauranteId: String!
    items: [ItemPedidoInput!]!
    total: Float!
  }

  type Query {
    pedidoConDetalle(id: ID!): PedidoConDetalle
    pedidosCliente(clienteId: ID, pagina: Int, limite: Int): [Pedido]
    restaurantes(pagina: Int, limite: Int, ciudad: String, cocina: String, nombre: String): PaginaRestaurantes
  }

  type Mutation {
    crearPedido(input: CrearPedidoInput!): Pedido
    cancelarPedido(id: ID!): Pedido
  }
`;

module.exports = { typeDefs };
