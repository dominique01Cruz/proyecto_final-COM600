const { validarNuevoCliente, sanitizarCliente, construirPagina } = require('../../src/clienteLogic');

describe('reglas de negocio de clientes', () => {
  test('rechaza email con formato invalido', () => {
    const r = validarNuevoCliente({
      nombre: 'Juan Perez',
      email: 'no-es-email',
      password: 'clave12345',
      rol: 'cliente',
    });
    expect(r.ok).toBe(false);
    expect(r.errores.join(' ')).toMatch(/email/);
  });

  test('rechaza rol inexistente', () => {
    const r = validarNuevoCliente({
      nombre: 'Juan Perez',
      email: 'juan@correo.com',
      password: 'clave12345',
      rol: 'superadmin',
    });
    expect(r.ok).toBe(false);
    expect(r.errores.join(' ')).toMatch(/rol/);
  });

  test('rechaza password corta', () => {
    const r = validarNuevoCliente({
      nombre: 'Juan Perez',
      email: 'juan@correo.com',
      password: '1234',
      rol: 'cliente',
    });
    expect(r.ok).toBe(false);
    expect(r.errores.join(' ')).toMatch(/password/);
  });

  test('acepta cliente valido y sanitiza password_hash', () => {
    const r = validarNuevoCliente({
      nombre: 'Juan Perez',
      email: 'juan@correo.com',
      password: 'clave12345',
      rol: 'cliente',
    });
    expect(r.ok).toBe(true);
    const limpio = sanitizarCliente({ id: 1, password_hash: 'secreto' });
    expect(limpio.password_hash).toBeUndefined();
    expect(limpio.id).toBe(1);
  });

  test('construye pagina con totales correctos', () => {
    const p = construirPagina([1, 2, 3], 10, 1, 3);
    expect(p.totalPaginas).toBe(4);
    expect(p.resultados).toHaveLength(3);
  });
});
