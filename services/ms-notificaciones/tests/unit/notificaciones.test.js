const {
  CLAVE_IDEMPOTENCIA,
  construirNotificacion,
  procesarEvento,
} = require('../../src/notifLogic');

function crearFakeRedis() {
  const datos = new Map();
  const listas = new Map();
  const zsets = new Map();
  return {
    datos,
    redis: {
      set: async (clave, valor, ...resto) => {
        const modoNx = resto.includes('NX');
        if (modoNx && datos.has(clave)) return null;
        datos.set(clave, valor);
        return 'OK';
      },
      hset: async (clave, objeto) => {
        const actual = datos.get(clave) || {};
        datos.set(clave, { ...actual, ...objeto });
        return Object.keys(objeto).length;
      },
      rpush: async (clave, valor) => {
        const lista = listas.get(clave) || [];
        lista.push(valor);
        listas.set(clave, lista);
        return lista.length;
      },
      zadd: async (clave, score, valor) => {
        const z = zsets.get(clave) || new Map();
        z.set(valor, score);
        zsets.set(clave, z);
        return 1;
      },
    },
  };
}

const loggerSilencioso = { info: () => {}, warn: () => {}, error: () => {} };

describe('logica de notificaciones', () => {
  test('construirNotificacion genera mensaje para pedido.creado', () => {
    const n = construirNotificacion({ pedidoId: 5, clienteId: 9 }, 'pedido.creado');
    expect(n.pedidoId).toBe(5);
    expect(n.clienteId).toBe(9);
    expect(n.mensaje).toMatch(/en espera de pago/);
    expect(n.id).toBeTruthy();
  });

  test('procesarEvento guarda una vez (SET NX) y descarta duplicados', async () => {
    const fake = crearFakeRedis();
    const evento = { pedidoId: 3, clienteId: 8, total: 40 };
    const primero = await procesarEvento({
      evento,
      tipoEvento: 'pedido.creado',
      redis: fake.redis,
      logger: loggerSilencioso,
    });
    const segundo = await procesarEvento({
      evento,
      tipoEvento: 'pedido.creado',
      redis: fake.redis,
      logger: loggerSilencioso,
    });
    expect(primero.procesado).toBe(true);
    expect(segundo.procesado).toBe(false);
    expect(segundo.motivo).toMatch(/duplicado/);
    expect(fake.datos.has(CLAVE_IDEMPOTENCIA(3, 'pedido.creado'))).toBe(true);
  });

  test('procesarEvento rechaza pedidoId invalido', async () => {
    const fake = crearFakeRedis();
    await expect(
      procesarEvento({
        evento: { pedidoId: 'xyz' },
        tipoEvento: 'pedido.creado',
        redis: fake.redis,
        logger: loggerSilencioso,
      })
    ).rejects.toThrow(/pedidoId invalido/);
  });

  test('eventos de distinto tipo para el mismo pedido no colisionan en idempotencia', async () => {
    const fake = crearFakeRedis();
    const evento = { pedidoId: 7, total: 20 };
    const creado = await procesarEvento({
      evento,
      tipoEvento: 'pedido.creado',
      redis: fake.redis,
      logger: loggerSilencioso,
    });
    const confirmado = await procesarEvento({
      evento,
      tipoEvento: 'pedido.confirmado',
      redis: fake.redis,
      logger: loggerSilencioso,
    });
    expect(creado.procesado).toBe(true);
    expect(confirmado.procesado).toBe(true);
  });

  test('construirNotificacion para pedido.confirmado usa mensaje de confirmacion', () => {
    const n = construirNotificacion({ pedidoId: 2 }, 'pedido.confirmado');
    expect(n.mensaje).toMatch(/confirmado/);
    expect(n.tipoEvento).toBe('pedido.confirmado');
  });
});
