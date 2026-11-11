const { decidirAprobacion, procesarPedidoCreado } = require('../../src/pagoLogic');

function crearFakeRepo() {
  const claves = new Map();
  const pagos = [];
  const publicados = [];
  return {
    claves,
    pagos,
    publicados,
    deps: {
      registrarIdempotencia: async (clave) => {
        if (claves.has(clave)) return false;
        claves.set(clave, true);
        return true;
      },
      guardarPago: async (pago) => {
        pagos.push(pago);
        return pago;
      },
      publicar: async (routingKey, payload) => {
        publicados.push({ routingKey, payload });
      },
    },
  };
}

describe('logica de pagos', () => {
  test('decidirAprobacion es determinista para la misma semilla', () => {
    const a = decidirAprobacion('pedido:1');
    const b = decidirAprobacion('pedido:1');
    expect(a).toEqual(b);
    expect(typeof a.aprobado).toBe('boolean');
  });

  test('decidirAprobacion incluye motivo cuando rechaza', () => {
    for (let i = 1; i <= 50; i += 1) {
      const r = decidirAprobacion(`pedido:${i}`);
      if (!r.aprobado) {
        expect(r.motivo).toBeTruthy();
      }
    }
  });

  test('procesarPedidoCreado procesa una sola vez (idempotencia)', async () => {
    const fake = crearFakeRepo();
    const evento = { pedidoId: 10, total: 25.5 };
    const primero = await procesarPedidoCreado(evento, fake.deps);
    const segundo = await procesarPedidoCreado(evento, fake.deps);
    expect(primero.procesado).toBe(true);
    expect(segundo.procesado).toBe(false);
    expect(segundo.motivo).toMatch(/duplicado/);
    expect(fake.pagos).toHaveLength(1);
    expect(fake.publicados).toHaveLength(1);
  });

  test('procesarPedidoCreado publica pago.aprobado cuando la decision aprueba', async () => {
    const fake = crearFakeRepo();
    const evento = { pedidoId: 999, total: 60 };
    const resultado = await procesarPedidoCreado(evento, fake.deps);
    expect(resultado.procesado).toBe(true);
    expect(fake.publicados[0].routingKey).toBe(
      resultado.estado === 'APROBADO' ? 'pago.aprobado' : 'pago.rechazado'
    );
    expect(fake.publicados[0].payload.pedidoId).toBe(999);
  });

  test('procesarPedidoCreado rechaza evento con pedidoId invalido', async () => {
    const fake = crearFakeRepo();
    await expect(procesarPedidoCreado({ pedidoId: 'abc' }, fake.deps)).rejects.toThrow(
      /pedidoId invalido/
    );
    expect(fake.pagos).toHaveLength(0);
  });
});
