const { PostgreSqlContainer } = require('@testcontainers/postgresql');
const request = require('supertest');

let contenedor;
let app;
let pool;
let repo;

beforeAll(async () => {
  contenedor = await new PostgreSqlContainer('postgres:16.3-alpine').start();
  process.env.DATABASE_URL = contenedor.getConnectionUri();
  const db = require('../../src/db');
  pool = db.pool;
  await db.migrate();
  repo = require('../../src/pagosRepo');
  app = require('../../src/app').crearApp();
}, 120000);

afterAll(async () => {
  if (pool) await pool.end();
  if (contenedor) await contenedor.stop();
});

describe('API de pagos (integracion PostgreSQL)', () => {
  test('POST /v1/pagos procesa un pago y devuelve 201', async () => {
    const res = await request(app).post('/v1/pagos').send({ pedidoId: 1, monto: 45.5 });
    expect(res.status).toBe(201);
    expect(['APROBADO', 'RECHAZADO']).toContain(res.body.estado);
    expect(Number(res.body.monto)).toBe(45.5);
  });

  test('POST /v1/pagos duplicado devuelve 409', async () => {
    const res = await request(app).post('/v1/pagos').send({ pedidoId: 1, monto: 45.5 });
    expect(res.status).toBe(409);
  });

  test('GET /v1/pagos lista con paginacion', async () => {
    await request(app).post('/v1/pagos').send({ pedidoId: 2, monto: 30 });
    const res = await request(app).get('/v1/pagos?pagina=1&limite=10');
    expect(res.status).toBe(200);
    expect(res.body.total).toBeGreaterThanOrEqual(2);
    expect(Array.isArray(res.body.resultados)).toBe(true);
  });

  test('GET /v1/pagos/pedido/:pedidoId devuelve los pagos del pedido', async () => {
    const res = await request(app).get('/v1/pagos/pedido/1');
    expect(res.status).toBe(200);
    expect(res.body.resultados).toHaveLength(1);
    expect(res.body.resultados[0].pedido_id).toBe('1');
  });

  test('idempotencia a nivel de BD: registrar dos veces la misma clave', async () => {
    const primera = await repo.registrarIdempotencia('pedido:77');
    const segunda = await repo.registrarIdempotencia('pedido:77');
    expect(primera).toBe(true);
    expect(segunda).toBe(false);
  });
});
