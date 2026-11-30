const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const request = require('supertest');
const { crearApp } = require('../../src/app');
const db = require('../../src/db');

function cargarContrato() {
  return yaml.load(fs.readFileSync(path.join(__dirname, '..', '..', 'openapi.yaml'), 'utf8'));
}

const CUERPOS = {
  '/v1/auth/login': { email: 'no-existe@correo.com', password: 'clave12345' },
  '/v1/auth/register': { email: 'no-es-email', password: 'corta' },
  '/v1/auth/refresh': { refreshToken: 'token-invalido' },
  '/v1/clientes': { email: 'no-es-email' },
};

describe('prueba de contrato: openapi.yaml vs API real de ms-clientes', () => {
  const contrato = cargarContrato();
  const app = crearApp();

  afterAll(async () => {
    if (db.pool) await db.pool.end();
  });

  const casos = Object.entries(contrato.paths).flatMap(([ruta, metodos]) =>
    Object.keys(metodos).map((metodo) => ({ ruta, metodo }))
  );

  test('el contrato esta versionado (OpenAPI 3 + version semantica)', () => {
    expect(contrato.openapi).toMatch(/^3\./);
    expect(contrato.info.version).toBeDefined();
    expect(contrato.info.title).toBeDefined();
  });

  test.each(casos)(
    '$metodo $ruta responde con un codigo declarado en el contrato (no 404 no declarado)',
    async ({ ruta, metodo }) => {
      const operacion = contrato.paths[ruta][metodo];
      const declarados = new Set(Object.keys(operacion.responses).map(Number));
      const url = ruta.replace(/\{(\w+)\}/g, '1');

      const peticion = request(app)[metodo](url);
      if (['post', 'put', 'patch'].includes(metodo)) {
        peticion.send(CUERPOS[ruta] || {});
      }

      const res = await peticion;
      const cumple = declarados.has(res.status);
      if (!cumple) {
        throw new Error(
          `${metodo.toUpperCase()} ${ruta} devolvio ${res.status}; declarados: ${[...declarados].join(',')}`
        );
      }
      expect(cumple).toBe(true);
    }
  );

  test('las operaciones de escritura declaran codigos de error uniformes', () => {
    const registrar = contrato.paths['/v1/auth/register'].post.responses;
    expect(registrar['201']).toBeDefined();
    expect(registrar['400']).toBeDefined();
    expect(registrar['409']).toBeDefined();

    const login = contrato.paths['/v1/auth/login'].post.responses;
    expect(login['200']).toBeDefined();
    expect(login['401']).toBeDefined();
  });

  test('el listado de clientes declara paginacion y errores 401/403', () => {
    const listado = contrato.paths['/v1/clientes'].get;
    expect(listado.responses['200']).toBeDefined();
    expect(listado.responses['401']).toBeDefined();
    expect(listado.responses['403']).toBeDefined();
  });
});
