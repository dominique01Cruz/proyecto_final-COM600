const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const RAIZ_REPO = path.join(__dirname, '..', '..', '..');

function cargarContrato(servicio) {
  const ruta = path.join(RAIZ_REPO, 'services', servicio, 'openapi.yaml');
  return yaml.load(fs.readFileSync(ruta, 'utf8'));
}

describe('prueba de contrato: gateway (consumidor) vs contratos REST versionados', () => {
  test('ms-clientes declara los endpoints que el gateway consume', () => {
    const doc = cargarContrato('ms-clientes');
    expect(doc.openapi).toMatch(/^3\./);
    expect(doc.info.version).toBeDefined();

    const rutas = doc.paths;
    expect(rutas['/v1/auth/login']).toBeDefined();
    expect(rutas['/v1/auth/register']).toBeDefined();
    expect(rutas['/v1/clientes'].get).toBeDefined();
    expect(rutas['/v1/clientes/{id}'].get).toBeDefined();

    const listado = rutas['/v1/clientes'].get.responses;
    expect(listado['200']).toBeDefined();
    expect(listado['401']).toBeDefined();
    expect(listado['403']).toBeDefined();
  });

  test('ms-pedidos declara los endpoints que el gateway consume', () => {
    const doc = cargarContrato('ms-pedidos');
    const rutas = doc.paths;

    expect(rutas['/v1/pedidos'].post).toBeDefined();
    expect(rutas['/v1/pedidos'].get).toBeDefined();
    expect(rutas['/v1/pedidos/{id}'].get).toBeDefined();
    expect(rutas['/v1/pedidos/{id}/cancelar'].patch).toBeDefined();

    expect(rutas['/v1/pedidos'].post.responses['201']).toBeDefined();
    expect(rutas['/v1/pedidos'].get.responses['200']).toBeDefined();
    expect(rutas['/v1/pedidos/{id}/cancelar'].patch.responses['200']).toBeDefined();
  });

  test('ms-restaurantes declara los endpoints que el gateway consume', () => {
    const doc = cargarContrato('ms-restaurantes');
    const rutas = doc.paths;

    expect(rutas['/v1/restaurantes'].get).toBeDefined();
    expect(rutas['/v1/restaurantes/{id}'].get).toBeDefined();
    expect(rutas['/v1/restaurantes'].get.responses['200']).toBeDefined();
  });

  test('los tres contratos estan versionados y usan OpenAPI 3', () => {
    ['ms-clientes', 'ms-pedidos', 'ms-restaurantes'].forEach((servicio) => {
      const doc = cargarContrato(servicio);
      expect(doc.openapi).toMatch(/^3\./);
      expect(doc.info.version).toBeDefined();
    });
  });
});
