const { PostgreSqlContainer } = require('@testcontainers/postgresql');
const request = require('supertest');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

let contenedor;
let app;
let pool;
let dirClaves;

beforeAll(async () => {
  contenedor = await new PostgreSqlContainer('postgres:16.3-alpine').start();

  dirClaves = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-keys-'));
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  process.env.JWT_PRIVATE_KEY_PATH = path.join(dirClaves, 'private.pem');
  process.env.JWT_PUBLIC_KEY_PATH = path.join(dirClaves, 'public.pem');
  fs.writeFileSync(process.env.JWT_PRIVATE_KEY_PATH, privateKey.export({ type: 'pkcs1', format: 'pem' }));
  fs.writeFileSync(process.env.JWT_PUBLIC_KEY_PATH, publicKey.export({ type: 'pkcs1', format: 'pem' }));
  process.env.JWT_ISSUER = 'rapidfood-test';
  process.env.JWT_AUDIENCE = 'rapidfood-test';

  process.env.DATABASE_URL = contenedor.getConnectionUri();
  const db = require('../../src/db');
  pool = db.pool;
  await db.migrate();
  app = require('../../src/app').crearApp();
}, 120000);

afterAll(async () => {
  if (pool) await pool.end();
  if (contenedor) await contenedor.stop();
  if (dirClaves) fs.rmSync(dirClaves, { recursive: true, force: true });
});

describe('API de clientes (integracion PostgreSQL)', () => {
  test('POST /v1/auth/register crea cliente y devuelve 201 con tokens', async () => {
    const res = await request(app).post('/v1/auth/register').send({
      nombre: 'Cliente Prueba',
      email: 'prueba@correo.com',
      password: 'clave12345',
      rol: 'cliente',
      direccion: 'Calle 1',
    });
    expect(res.status).toBe(201);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();
    expect(res.body.cliente.password_hash).toBeUndefined();
  });

  test('POST /v1/auth/login devuelve JWT valido', async () => {
    const res = await request(app).post('/v1/auth/login').send({
      email: 'prueba@correo.com',
      password: 'clave12345',
    });
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toMatch(/^eyJ/);
  });

  test('POST /v1/auth/register con email duplicado devuelve 409', async () => {
    const res = await request(app).post('/v1/auth/register').send({
      nombre: 'Otro Cliente',
      email: 'prueba@correo.com',
      password: 'clave12345',
      rol: 'cliente',
    });
    expect(res.status).toBe(409);
  });

  test('GET /v1/clientes sin token devuelve 401', async () => {
    const res = await request(app).get('/v1/clientes');
    expect(res.status).toBe(401);
  });

  test('GET /v1/clientes con rol cliente devuelve 403', async () => {
    const login = await request(app).post('/v1/auth/login').send({
      email: 'prueba@correo.com',
      password: 'clave12345',
    });
    const res = await request(app)
      .get('/v1/clientes')
      .set('Authorization', `Bearer ${login.body.accessToken}`);
    expect(res.status).toBe(403);
  });

  test('GET /v1/clientes con rol admin devuelve pagina con total', async () => {
    await request(app).post('/v1/auth/register').send({
      nombre: 'Admin Prueba',
      email: 'admin@correo.com',
      password: 'clave12345',
      rol: 'admin',
    });
    const login = await request(app).post('/v1/auth/login').send({
      email: 'admin@correo.com',
      password: 'clave12345',
    });
    const res = await request(app)
      .get('/v1/clientes?pagina=1&limite=5')
      .set('Authorization', `Bearer ${login.body.accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.total).toBeGreaterThanOrEqual(2);
    expect(Array.isArray(res.body.resultados)).toBe(true);
  });
});
