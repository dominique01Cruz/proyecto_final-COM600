const { ClientesAPI } = require('../../src/dataSources/clientes');
const { PedidosAPI } = require('../../src/dataSources/pedidos');
const { RestaurantesAPI } = require('../../src/dataSources/restaurantes');

describe('ClientesAPI (contrato REST con ms-clientes)', () => {
  test('obtenerCliente consulta GET /v1/clientes/:id', async () => {
    const api = new ClientesAPI({ token: null });
    api.get = jest.fn().mockResolvedValue({ id: 1, nombre: 'Ana' });
    const resultado = await api.obtenerCliente(1);
    expect(api.get).toHaveBeenCalledWith('/v1/clientes/1');
    expect(resultado.id).toBe(1);
  });

  test('obtenerClientes consulta GET /v1/clientes?ids=... y devuelve resultados', async () => {
    const api = new ClientesAPI({ token: null });
    api.get = jest.fn().mockResolvedValue({ resultados: [{ id: 1 }] });
    const resultado = await api.obtenerClientes([1, 2]);
    expect(api.get).toHaveBeenCalledWith('/v1/clientes?ids=1,2');
    expect(resultado).toHaveLength(1);
  });

  test('obtenerClientes tolera respuesta sin resultados', async () => {
    const api = new ClientesAPI({ token: null });
    api.get = jest.fn().mockResolvedValue({});
    expect(await api.obtenerClientes([1])).toEqual([]);
  });

  test('willSendRequest inyecta el bearer token', () => {
    const api = new ClientesAPI({ token: 'abc' });
    const cabeceras = {};
    api.willSendRequest('/v1/clientes', { headers: cabeceras });
    expect(cabeceras.authorization).toBe('Bearer abc');
  });

  test('willSendRequest no inyecta nada sin token', () => {
    const api = new ClientesAPI({ token: null });
    const cabeceras = {};
    api.willSendRequest('/v1/clientes', { headers: cabeceras });
    expect(cabeceras.authorization).toBeUndefined();
  });
});

describe('PedidosAPI (contrato REST con ms-pedidos)', () => {
  test('obtenerPedido consulta GET /v1/pedidos/:id', async () => {
    const api = new PedidosAPI({ token: null });
    api.get = jest.fn().mockResolvedValue({ id: 10 });
    await api.obtenerPedido(10);
    expect(api.get).toHaveBeenCalledWith('/v1/pedidos/10');
  });

  test('listarPedidos pagina por defecto sin clienteId', async () => {
    const api = new PedidosAPI({ token: null });
    api.get = jest.fn().mockResolvedValue({ content: [{ id: 1 }] });
    const resultado = await api.listarPedidos({});
    expect(api.get).toHaveBeenCalledWith('/v1/pedidos?pagina=1&limite=20');
    expect(resultado).toHaveLength(1);
  });

  test('listarPedidos incluye clienteId cuando se envia', async () => {
    const api = new PedidosAPI({ token: null });
    api.get = jest.fn().mockResolvedValue({ content: [] });
    await api.listarPedidos({ clienteId: 5, pagina: 2, limite: 10 });
    expect(api.get).toHaveBeenCalledWith('/v1/pedidos?pagina=2&limite=10&clienteId=5');
  });

  test('listarPedidos devuelve lista vacia si no hay content', async () => {
    const api = new PedidosAPI({ token: null });
    api.get = jest.fn().mockResolvedValue({});
    expect(await api.listarPedidos()).toEqual([]);
  });

  test('crearPedido envia POST /v1/pedidos con el cuerpo mapeado', async () => {
    const api = new PedidosAPI({ token: 't' });
    api.post = jest.fn().mockResolvedValue({ id: 7 });
    await api.crearPedido({
      restauranteId: 'abc',
      items: [{ producto: 'Pizza', cantidad: 1, precioUnitario: 30 }],
      total: 30,
    });
    expect(api.post).toHaveBeenCalledWith('/v1/pedidos', {
      body: {
        restauranteId: 'abc',
        items: [{ producto: 'Pizza', cantidad: 1, precioUnitario: 30 }],
        total: 30,
      },
    });
  });

  test('cancelarPedido envia PATCH /v1/pedidos/:id/cancelar', async () => {
    const api = new PedidosAPI({ token: null });
    api.patch = jest.fn().mockResolvedValue({ estado: 'CANCELADO' });
    await api.cancelarPedido(7);
    expect(api.patch).toHaveBeenCalledWith('/v1/pedidos/7/cancelar');
  });

  test('willSendRequest inyecta el bearer token', () => {
    const api = new PedidosAPI({ token: 'abc' });
    const cabeceras = {};
    api.willSendRequest('/v1/pedidos', { headers: cabeceras });
    expect(cabeceras.authorization).toBe('Bearer abc');
  });
});

describe('RestaurantesAPI (contrato REST con ms-restaurantes)', () => {
  test('listar pagina por defecto', async () => {
    const api = new RestaurantesAPI({ token: null });
    api.get = jest.fn().mockResolvedValue({ resultados: [] });
    await api.listar();
    expect(api.get).toHaveBeenCalledWith('/v1/restaurantes?pagina=1&limite=10');
  });

  test('listar agrega filtros de ciudad, cocina y nombre', async () => {
    const api = new RestaurantesAPI({ token: null });
    api.get = jest.fn().mockResolvedValue({ resultados: [] });
    await api.listar({ ciudad: 'Sucre', cocina: 'Pizza', nombre: 'Roma' });
    expect(api.get).toHaveBeenCalledWith(
      '/v1/restaurantes?pagina=1&limite=10&ciudad=Sucre&cocina=Pizza&nombre=Roma'
    );
  });

  test('obtenerRestaurante consulta GET /v1/restaurantes/:id', async () => {
    const api = new RestaurantesAPI({ token: null });
    api.get = jest.fn().mockResolvedValue({ _id: 'abc' });
    await api.obtenerRestaurante('abc');
    expect(api.get).toHaveBeenCalledWith('/v1/restaurantes/abc');
  });

  test('obtenerRestaurantes consulta con ids separados por coma', async () => {
    const api = new RestaurantesAPI({ token: null });
    api.get = jest.fn().mockResolvedValue({ resultados: [{ _id: 'a' }, { _id: 'b' }] });
    const resultado = await api.obtenerRestaurantes(['a', 'b']);
    expect(api.get).toHaveBeenCalledWith('/v1/restaurantes?ids=a,b');
    expect(resultado).toHaveLength(2);
  });

  test('obtenerRestaurantes tolera respuesta sin resultados', async () => {
    const api = new RestaurantesAPI({ token: null });
    api.get = jest.fn().mockResolvedValue({});
    expect(await api.obtenerRestaurantes(['a'])).toEqual([]);
  });

  test('willSendRequest inyecta el bearer token', () => {
    const api = new RestaurantesAPI({ token: 'abc' });
    const cabeceras = {};
    api.willSendRequest('/v1/restaurantes', { headers: cabeceras });
    expect(cabeceras.authorization).toBe('Bearer abc');
  });
});
