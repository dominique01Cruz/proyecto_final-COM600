const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    'postgresql://rapidfood:rapidfood_dev_pwd@localhost:5432/rapidfood',
  max: 10,
  connectionTimeoutMillis: 5000,
});

async function migrate() {
  const dir = path.join(__dirname, '..', 'migrations');
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort();
  const client = await pool.connect();
  try {
    for (const f of files) {
      const sql = fs.readFileSync(path.join(dir, f), 'utf8');
      await client.query(sql);
    }
  } finally {
    client.release();
  }
}

async function contarClientes() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM clientes');
  return rows[0].n;
}

module.exports = { pool, migrate, contarClientes };
