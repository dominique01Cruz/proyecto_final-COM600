const jwt = require('jsonwebtoken');
const fs = require('fs');

function leerClavePublica() {
  const ruta = process.env.JWT_PUBLIC_KEY_PATH;
  if (!ruta) {
    throw new Error('JWT_PUBLIC_KEY_PATH no esta definido');
  }
  return fs.readFileSync(ruta, 'utf8');
}

function verificarToken(token) {
  return jwt.verify(token, leerClavePublica(), {
    algorithms: ['RS256'],
    issuer: process.env.JWT_ISSUER || 'rapidfood',
    audience: process.env.JWT_AUDIENCE || 'rapidfood-app',
  });
}

function middlewareJwtRs256(req, res, next) {
  const cabecera = req.headers.authorization || '';
  if (!cabecera.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token requerido' });
  }
  try {
    const claims = verificarToken(cabecera.slice(7));
    if (claims.tipo && claims.tipo !== 'access') {
      return res.status(401).json({ error: 'Tipo de token invalido' });
    }
    req.user = {
      id: Number(claims.sub),
      rol: claims.rol,
      email: claims.email,
    };
    return next();
  } catch {
    return res.status(401).json({ error: 'Token invalido o expirado' });
  }
}

function exigirRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Token requerido' });
    }
    if (!roles.includes(req.user.rol)) {
      return res.status(403).json({ error: 'Rol insuficiente para esta operacion' });
    }
    return next();
  };
}

module.exports = { verificarToken, middlewareJwtRs256, exigirRoles };
