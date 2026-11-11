const { resolvers, mapearPedido } = require('../../src/resolvers');

function crearContexto(overrides = {}) {
  return {
    user: { id: 1, rol: 'cliente', email: 'cliente@rapidfood.com' },
    token: 'token-de-prueba',
    dataSources: {
      pedidos: {
        obtenerPedido: jest.fn(),
        listarPedidos: jest.fn(),
        crearPedido: jest.fn(),
        cancelarPedido: jest.fn(),
      },
      clientes: {
        obtenerClientes: jest.fn(),
      },
      restaurantes: {
        obtenerRestaurantes: jest.fn(),
        listar: jest.fn(),
      },
    },
    dataloaders: {
      clientePorId: { load: jest.fn((id) => Promise.resolve({ id, nombre: 'Cliente', email: 'c@x.com', rol: 'cliente' })) },
      restaurantePorId: {
        load: jest.fn((id) =>
          Promise.resolve({
            _id: id,
            nombre: 'Restaurante',
            ciudad: 'Sucre',
            cocina: 'Pizza',
            menu: [{ nombre: 'Pizza', precio: 30 }],
          })
        ),
      },
    },
    ...overrides,
  };
}

describe('resolvers del gateway GraphQL', () => {
  test('pedidoConDetalle combina 3 servicios (pedidos + clientes + restaurantes)', async () => {
    const contexto = crearContexto();
    contexto.dataSources.pedidos.obtenerPedido.mockResolvedValue({
      id: 10,
      clienteId: 5,
      restauranteId: 'abc123',
      items: '[{"producto":"Pizza","cantidad":2,"precioUnitario":30}]',
      total: '60.00',
      estado: 'CONFIRMADO',
    });
    contexto.dataloaders.clientePorId.load.mockResolvedValue({
      id: 5,
      nombre: 'Juan',
      email: 'juan@x.com',
      rol: 'cliente',
    });
    contexto.dataloaders.restaurantePorId.load.mockResolvedValue({
      _id: 'abc123',
      nombre: 'Pizzeria',
      ciudad: 'Sucre',
      cocina: 'Pizza',
      menu: [],
    });

    const resultado = await resolvers.Query.pedidoConDetalle(null, { id: 10 }, contexto);

    expect(resultado.id).toBe('10');
    expect(resultado.items).toHaveLength(1);
    expect(resultado.cliente.nombre).toBe('Juan');
    expect(resultado.restaurante.nombre).toBe('Pizzeria');
    expect(contexto.dataloaders.clientePorId.load).toHaveBeenCalledWith(5);
    expect(contexto.dataloaders.restaurantePorId.load).toHaveBeenCalledWith('abc123');
  });

  test('pedidoConDetalle lanza UNAUTHORIZED sin usuario', async () => {
    const contexto = crearContexto({ user: null });
    await expect(
      resolvers.Query.pedidoConDetalle(null, { id: 1 }, contexto)
    ).rejects.toMatchObject({ extensions: { code: 'UNAUTHORIZED' } });
  });

  test('crearPedido delega en PedidosAPI y mapea el resultado', async () => {
    const contexto = crearContexto();
    contexto.dataSources.pedidos.crearPedido.mockResolvedValue({
      id: 7,
      clienteId: 1,
      restauranteId: 'r1',
      items: '[]',
      total: '25.50',
      estado: 'PENDIENTE',
    });
    const resultado = await resolvers.Mutation.crearPedido(
      null,
      { input: { restauranteId: 'r1', items: [], total: 25.5 } },
      contexto
    );
    expect(resultado.id).toBe('7');
    expect(resultado.estado).toBe('PENDIENTE');
    expect(contexto.dataSources.pedidos.crearPedido).toHaveBeenCalled();
  });

  test('mapearPedido parsea items JSON', () => {
    const mapeado = mapearPedido({
      id: 1,
      clienteId: 2,
      restauranteId: 'r',
      items: '[{"producto":"X","cantidad":1,"precioUnitario":10}]',
      total: '10.00',
      estado: 'PENDIENTE',
    });
    expect(mapeado.items[0].producto).toBe('X');
    expect(mapeado.total).toBe(10);
  });

  test('pedidosCliente usa el id del token si no se envia clienteId', async () => {
    const contexto = crearContexto();
    contexto.dataSources.pedidos.listarPedidos.mockResolvedValue([]);
    await resolvers.Query.pedidosCliente(null, { clienteId: null }, contexto);
    expect(contexto.dataSources.pedidos.listarPedidos).toHaveBeenCalledWith({
      clienteId: 1,
      pagina: undefined,
      limite: undefined,
    });
  });
});
