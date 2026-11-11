const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES_VALIDOS = ['cliente', 'restaurante', 'admin'];

function validarNuevoCliente(payload) {
  const errores = [];
  if (!payload || typeof payload !== 'object') {
    return { ok: false, errores: ['payload invalido'] };
  }
  if (!payload.nombre || String(payload.nombre).trim().length < 3) {
    errores.push('nombre: minimo 3 caracteres');
  }
  if (!payload.email || !EMAIL_REGEX.test(payload.email)) {
    errores.push('email: formato invalido');
  }
  if (!payload.password || String(payload.password).length < 8) {
    errores.push('password: minimo 8 caracteres');
  }
  if (!ROLES_VALIDOS.includes(payload.rol)) {
    errores.push('rol: debe ser cliente, restaurante o admin');
  }
  return { ok: errores.length === 0, errores };
}

const CAMPOS_PUBLICOS = ['id', 'nombre', 'email', 'rol', 'direccion', 'created_at'];

function sanitizarCliente(cliente) {
  const limpio = {};
  for (const campo of CAMPOS_PUBLICOS) {
    if (cliente[campo] !== undefined) {
      limpio[campo] = cliente[campo];
    }
  }
  return limpio;
}

function construirPagina(filas, total, pagina, limite) {
  return {
    total,
    pagina,
    limite,
    totalPaginas: Math.ceil(total / limite),
    resultados: filas,
  };
}

module.exports = { validarNuevoCliente, sanitizarCliente, construirPagina, EMAIL_REGEX, ROLES_VALIDOS };
