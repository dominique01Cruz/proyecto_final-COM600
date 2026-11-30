const { resolvers, mapearPedido, parsearItems } = require('../../src/resolvers');

function crearContexto(overrides = {}) {
  return {
    user: { id: 1, rol: 'cliente', email: 'c@x.com' },
    dataSources: {
      pedidos: {
        obtenerPedido: jest.fn(),
        listarPedidos: jest.fn(),
        crearPedido: jest.fn(),
        cancelarPedido: jest.fn(),
      },
      restaurantes: {
        listar: jest.fn(),
      },
    },
    dataloaders: {
      clientePorId: { load: jest.fn() },
      restaurantePorId: { load: jest.fn() },
    },
    ...overrides,
  };
}

describe('resolvers del gateway (casos adicionales)', () => {
  test('pedidoConDetalle devuelve null si el pedido no existe', async () => {
    const contexto = crearContexto();
    contexto.dataSources.pedidos.obtenerPedido.mockResolvedValue(null);
    const resultado = await resolvers.Query.pedidoConDetalle(null, { id: 1 }, contexto);
    expect(resultado).toBeNull();
    expect(contexto.dataloaders.clientePorId.load).not.toHaveBeenCalled();
  });

  test('restaurantes pagina los resultados del catalogo', async () => {
    const contexto = crearContexto();
    contexto.dataSources.restaurantes.listar.mockResolvedValue({
      total: 1,
      pagina: 1,
      limite: 10,
      resultados: [
        {
          _id: 'abc',
          nombre: 'Pizzeria',
          ciudad: 'Sucre',
          cocina: 'Pizza',
          menu: [{ _id: 'p1', nombre: 'Pizza', precio: 30, stock: 5, disponible: true }],
        },
      ],
    });
    const resultado = await resolvers.Query.restaurantes(null, {}, contexto);
    expect(resultado.total).toBe(1);
    expect(resultado.resultados[0].id).toBe('abc');
    expect(resultado.resultados[0].menu[0].id).toBe('p1');
  });

  test('restaurantes devuelve pagina vacia si el proveedor no trae resultados', async () => {
    const contexto = crearContexto();
    contexto.dataSources.restaurantes.listar.mockResolvedValue({});
    const resultado = await resolvers.Query.restaurantes(null, {}, contexto);
    expect(resultado.total).toBe(0);
    expect(resultado.resultados).toEqual([]);
  });

  test('cancelarPedido delega en PedidosAPI y mapea el resultado', async () => {
    const contexto = crearContexto();
    contexto.dataSources.pedidos.cancelarPedido.mockResolvedValue({
      id: 7,
      clienteId: 1,
      restauranteId: 'r1',
      items: '[]',
      total: '10.00',
      estado: 'CANCELADO',
    });
    const resultado = await resolvers.Mutation.cancelarPedido(null, { id: 7 }, contexto);
    expect(resultado.estado).toBe('CANCELADO');
    expect(contexto.dataSources.pedidos.cancelarPedido).toHaveBeenCalledWith(7);
  });

  test('cancelarPedido exige usuario autenticado', async () => {
    const contexto = crearContexto({ user: null });
    await expect(
      resolvers.Mutation.cancelarPedido(null, { id: 7 }, contexto)
    ).rejects.toMatchObject({ extensions: { code: 'UNAUTHORIZED' } });
  });

  test('parsearItems devuelve lista vacia ante JSON invalido', () => {
    expect(parsearItems({ items: 'no-json' })).toEqual([]);
    expect(parsearItems(null)).toBeNull();
  });

  test('mapearPedido devuelve null sin pedido', () => {
    expect(mapearPedido(null)).toBeNull();
  });
});
