const { buildSchema } = require('graphql');
const { typeDefs } = require('../../src/schema');

describe('esquema GraphQL del gateway', () => {
  test('el SDL es valido y construye un esquema ejecutable', () => {
    const esquema = buildSchema(typeDefs);
    expect(esquema).toBeDefined();
  });

  test('Query declara las consultas del BFF', () => {
    const esquema = buildSchema(typeDefs);
    const campos = Object.keys(esquema.getQueryType().getFields());
    expect(campos).toEqual(
      expect.arrayContaining(['pedidoConDetalle', 'pedidosCliente', 'restaurantes'])
    );
  });

  test('Mutation declara crearPedido y cancelarPedido', () => {
    const esquema = buildSchema(typeDefs);
    const campos = Object.keys(esquema.getMutationType().getFields());
    expect(campos).toEqual(expect.arrayContaining(['crearPedido', 'cancelarPedido']));
  });

  test('PedidoConDetalle combina los tres servicios (cliente y restaurante anidados)', () => {
    const esquema = buildSchema(typeDefs);
    const campos = esquema.getType('PedidoConDetalle').getFields();
    expect(Object.keys(campos)).toEqual(
      expect.arrayContaining(['id', 'estado', 'total', 'items', 'cliente', 'restaurante'])
    );
    expect(campos.cliente.type.toString()).toContain('Cliente');
    expect(campos.restaurante.type.toString()).toContain('Restaurante');
  });
});
