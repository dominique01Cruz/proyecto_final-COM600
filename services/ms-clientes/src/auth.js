const jwt = require('jsonwebtoken');
const fs = require('fs');

function leerClave(ruta) {
  return fs.readFileSync(ruta, 'utf8');
}

function firmarAccessToken(cliente) {
  return jwt.sign(
    { rol: cliente.rol, email: cliente.email },
    leerClave(process.env.JWT_PRIVATE_KEY_PATH),
    {
      algorithm: 'RS256',
      issuer: process.env.JWT_ISSUER || 'rapidfood',
      audience: process.env.JWT_AUDIENCE || 'rapidfood-app',
      subject: String(cliente.id),
      expiresIn: Number(process.env.JWT_EXPIRES_IN || 3600),
    }
  );
}

function firmarRefreshToken(cliente) {
  return jwt.sign(
    { tipo: 'refresh' },
    leerClave(process.env.JWT_PRIVATE_KEY_PATH),
    {
      algorithm: 'RS256',
      issuer: process.env.JWT_ISSUER || 'rapidfood',
      audience: process.env.JWT_AUDIENCE || 'rapidfood-app',
      subject: String(cliente.id),
      expiresIn: 604800,
    }
  );
}

function verificarToken(token) {
  return jwt.verify(token, leerClave(process.env.JWT_PUBLIC_KEY_PATH), {
    algorithms: ['RS256'],
    issuer: process.env.JWT_ISSUER || 'rapidfood',
    audience: process.env.JWT_AUDIENCE || 'rapidfood-app',
  });
}

function middlewareAutenticacion(req, res, next) {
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

module.exports = {
  firmarAccessToken,
  firmarRefreshToken,
  verificarToken,
  middlewareAutenticacion,
  exigirRoles,
};
