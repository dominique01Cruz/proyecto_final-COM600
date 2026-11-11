const bcrypt = require('bcrypt');

const COST = 12;

async function hash(password) {
  return bcrypt.hash(password, COST);
}

async function verify(password, hashGuardado) {
  return bcrypt.compare(password, hashGuardado);
}

module.exports = { hash, verify, COST };
