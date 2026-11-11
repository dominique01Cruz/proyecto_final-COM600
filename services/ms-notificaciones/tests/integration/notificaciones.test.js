const { RedisContainer } = require('@testcontainers/redis');
const request = require('supertest');

let contenedor;
let app;
let clienteRedis;

beforeAll(async () => {
  contenedor = await new RedisContainer('redis:7.2.4-alpine').start();
  process.env.REDIS_URL = `redis://${contenedor.getHost()}:${contenedor.getMappedPort(6379)}`;
  delete require.cache[require.resolve('../../src/redis')];
  clienteRedis = require('../../src/redis');
  app = require('../../src/app').crearApp();
}, 120000);

afterAll(async () => {
  if (clienteRedis) clienteRedis.disconnect();
  if (contenedor) await contenedor.stop();
});

describe('API de notificaciones (integracion Redis)', () => {
  test('procesarEvento con Redis real guarda y expone por pedido', async () => {
    const { procesarEvento, porPedido } = require('../../src/notifLogic');
    const logger = { info: () => {}, warn: () => {}, error: () => {} };
    const r = await procesarEvento({
      evento: { pedidoId: 11, clienteId: 5, total: 30 },
      tipoEvento: 'pedido.creado',
      redis: clienteRedis,
      logger,
    });
    expect(r.procesado).toBe(true);
    const notificaciones = await porPedido(clienteRedis, 11);
    expect(notificaciones).toHaveLength(1);
    expect(notificaciones[0].pedidoId).toBe('11');
  });

  test('GET /v1/notificaciones lista con paginacion', async () => {
    const res = await request(app).get('/v1/notificaciones?pagina=1&limite=10');
    expect(res.status).toBe(200);
    expect(res.body.total).toBeGreaterThanOrEqual(1);
    expect(Array.isArray(res.body.resultados)).toBe(true);
  });

  test('GET /v1/notificaciones/pedido/:pedidoId devuelve las del pedido', async () => {
    const res = await request(app).get('/v1/notificaciones/pedido/11');
    expect(res.status).toBe(200);
    expect(res.body.resultados).toHaveLength(1);
  });

  test('GET /v1/notificaciones/pedido/:pedidoId sin datos devuelve 404', async () => {
    const res = await request(app).get('/v1/notificaciones/pedido/99999');
    expect(res.status).toBe(404);
  });

  test('SET NX real: segunda adquisicion de la misma clave falla', async () => {
    const primera = await clienteRedis.set('notif:prueba:1:pedido.creado', '1', 'EX', 60, 'NX');
    const segunda = await clienteRedis.set('notif:prueba:1:pedido.creado', '1', 'EX', 60, 'NX');
    expect(primera).toBe('OK');
    expect(segunda).toBeNull();
  });
});
