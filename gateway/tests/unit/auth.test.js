const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const jwt = require('jsonwebtoken');

const { extraerToken, verificarUsuario } = require('../../src/auth');

let dirClaves;
let clavePrivada;

beforeAll(() => {
  dirClaves = fs.mkdtempSync(path.join(os.tmpdir(), 'gw-keys-'));
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  clavePrivada = privateKey;
  fs.writeFileSync(path.join(dirClaves, 'public.pem'), publicKey.export({ type: 'pkcs1', format: 'pem' }));
  process.env.JWT_PUBLIC_KEY_PATH = path.join(dirClaves, 'public.pem');
  process.env.JWT_ISSUER = 'rapidfood-test';
  process.env.JWT_AUDIENCE = 'rapidfood-test';
});

afterAll(() => {
  if (dirClaves) fs.rmSync(dirClaves, { recursive: true, force: true });
});

function firmarToken(claims = {}, opciones = {}) {
  return jwt.sign(
    { rol: 'cliente', email: 'cliente@rapidfood.com', ...claims },
    clavePrivada,
    {
      algorithm: 'RS256',
      issuer: process.env.JWT_ISSUER,
      audience: process.env.JWT_AUDIENCE,
      subject: '1',
      expiresIn: '5m',
      ...opciones,
    }
  );
}

describe('auth del gateway', () => {
  test('extraerToken devuelve null sin cabecera de autorizacion', () => {
    expect(extraerToken({ headers: {} })).toBeNull();
    expect(extraerToken({ headers: { authorization: 'Basic abc' } })).toBeNull();
  });

  test('extraerToken devuelve el token con prefijo Bearer', () => {
    expect(extraerToken({ headers: { authorization: 'Bearer abc.def' } })).toBe('abc.def');
  });

  test('verificarUsuario acepta un token valido y mapea los claims', () => {
    const usuario = verificarUsuario(firmarToken({ rol: 'admin', email: 'a@x.com' }));
    expect(usuario).toEqual({ id: 1, rol: 'admin', email: 'a@x.com' });
  });

  test('verificarUsuario rechaza token firmado con otra clave', () => {
    const { privateKey: otraClave } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
    const falso = jwt.sign(
      { rol: 'admin' },
      otraClave,
      { algorithm: 'RS256', issuer: process.env.JWT_ISSUER, audience: process.env.JWT_AUDIENCE }
    );
    expect(verificarUsuario(falso)).toBeNull();
  });

  test('verificarUsuario rechaza issuer incorrecto', () => {
    const token = firmarToken({}, { issuer: 'otro-emisor' });
    expect(verificarUsuario(token)).toBeNull();
  });

  test('verificarUsuario rechaza un refresh token usado como access token', () => {
    const token = firmarToken({ tipo: 'refresh' });
    expect(verificarUsuario(token)).toBeNull();
  });

  test('verificarUsuario devuelve null ante un token malformado', () => {
    expect(verificarUsuario('no-es-un-jwt')).toBeNull();
    expect(verificarUsuario('')).toBeNull();
  });
});
