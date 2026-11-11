const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

function cargarClavePublica() {
  const ruta = process.env.JWT_PUBLIC_KEY_PATH || path.join(__dirname, '..', '..', 'security', 'keys', 'public.pem');
  return fs.readFileSync(ruta, 'utf8');
}

function extraerToken(req) {
  const cabecera = req.headers.authorization || '';
  if (!cabecera.startsWith('Bearer ')) {
    return null;
  }
  return cabecera.slice(7);
}

function verificarUsuario(token) {
  try {
    const claims = jwt.verify(token, cargarClavePublica(), {
      algorithms: ['RS256'],
      issuer: process.env.JWT_ISSUER || 'rapidfood',
      audience: process.env.JWT_AUDIENCE || 'rapidfood-app',
    });
    if (claims.tipo && claims.tipo !== 'access') {
      return null;
    }
    return {
      id: Number(claims.sub),
      rol: claims.rol,
      email: claims.email,
    };
  } catch {
    return null;
  }
}

module.exports = { extraerToken, verificarUsuario };
