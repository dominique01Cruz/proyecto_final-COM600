import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GenericContainer, StartedTestContainer } from 'testcontainers';
import request from 'supertest';
import * as jwt from 'jsonwebtoken';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { Restaurante, RestauranteSchema } from '../../src/restaurantes/restaurante.schema';
import { RestaurantesController } from '../../src/restaurantes/restaurantes.controller';
import { RestaurantesService } from '../../src/restaurantes/restaurantes.service';
import { AuthModule } from '../../src/auth/auth.module';
import { JwtAuthGuard } from '../../src/auth/jwt-auth.guard';
import { RolesGuard } from '../../src/auth/roles.guard';

describe('ms-restaurantes (integracion MongoDB)', () => {
  let contenedor: StartedTestContainer;
  let app: INestApplication;
  let dirClaves: string;
  let tokenAdmin: string;
  let tokenCliente: string;

  beforeAll(async () => {
    contenedor = await new GenericContainer('mongo:7.0.9')
      .withExposedPorts(27017)
      .start();
    const uri = `mongodb://localhost:${contenedor.getMappedPort(27017)}/rapidfood`;

    dirClaves = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-keys-rest-'));
    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
    process.env.JWT_PUBLIC_KEY_PATH = path.join(dirClaves, 'public.pem');
    fs.writeFileSync(process.env.JWT_PUBLIC_KEY_PATH, publicKey.export({ type: 'pkcs1', format: 'pem' }));
    const privada = privateKey.export({ type: 'pkcs1', format: 'pem' });
    process.env.JWT_ISSUER = 'rapidfood-test';
    process.env.JWT_AUDIENCE = 'rapidfood-test';
    tokenAdmin = jwt.sign({ rol: 'admin', email: 'admin@correo.com' }, privada, {
      algorithm: 'RS256',
      issuer: 'rapidfood-test',
      audience: 'rapidfood-test',
      subject: '1',
      expiresIn: 3600,
    });
    tokenCliente = jwt.sign({ rol: 'cliente', email: 'c@correo.com' }, privada, {
      algorithm: 'RS256',
      issuer: 'rapidfood-test',
      audience: 'rapidfood-test',
      subject: '2',
      expiresIn: 3600,
    });

    const testingModule: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(uri),
        MongooseModule.forFeature([{ name: Restaurante.name, schema: RestauranteSchema }]),
        AuthModule,
      ],
      controllers: [RestaurantesController],
      providers: [RestaurantesService, JwtAuthGuard, RolesGuard],
    }).compile();

    app = testingModule.createNestApplication();
    app.setGlobalPrefix('v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  }, 120000);

  afterAll(async () => {
    if (app) await app.close();
    if (contenedor) await contenedor.stop();
    if (dirClaves) fs.rmSync(dirClaves, { recursive: true, force: true });
  });

  test('GET /v1/restaurantes es publico y devuelve pagina vacia', async () => {
    const res = await request(app.getHttpServer()).get('/v1/restaurantes?pagina=1&limite=5');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(0);
  });

  test('POST /v1/restaurantes con admin crea restaurante (201)', async () => {
    const res = await request(app.getHttpServer())
      .post('/v1/restaurantes')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        nombre: 'Pizzeria Sucre',
        ciudad: 'Sucre',
        cocina: 'Pizza',
        menu: [{ nombre: 'Pizza Familiar', precio: 60, stock: 10 }],
      });
    expect(res.status).toBe(201);
    expect(res.body.nombre).toBe('Pizzeria Sucre');
    expect(res.body.menu).toHaveLength(1);
  });

  test('POST /v1/restaurantes con rol cliente devuelve 403', async () => {
    const res = await request(app.getHttpServer())
      .post('/v1/restaurantes')
      .set('Authorization', `Bearer ${tokenCliente}`)
      .send({ nombre: 'X', ciudad: 'Y', cocina: 'Z' });
    expect(res.status).toBe(403);
  });

  test('POST /v1/restaurantes sin token devuelve 401', async () => {
    const res = await request(app.getHttpServer())
      .post('/v1/restaurantes')
      .send({ nombre: 'X', ciudad: 'Y', cocina: 'Z' });
    expect(res.status).toBe(401);
  });

  test('GET /v1/restaurantes filtra por ciudad', async () => {
    const res = await request(app.getHttpServer()).get('/v1/restaurantes?ciudad=Sucre&limite=10');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.resultados[0].nombre).toBe('Pizzeria Sucre');
  });

  test('POST /v1/restaurantes/:id/menu agrega producto', async () => {
    const listado = await request(app.getHttpServer()).get('/v1/restaurantes?ciudad=Sucre');
    const id = listado.body.resultados[0]._id;
    const res = await request(app.getHttpServer())
      .post(`/v1/restaurantes/${id}/menu`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Pizza Personal', precio: 30, stock: 5 });
    expect(res.status).toBe(201);
    expect(res.body.menu).toHaveLength(2);
  });
});
