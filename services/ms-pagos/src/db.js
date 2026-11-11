const { Pool } = require('pg');

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    'postgresql://rapidfood:rapidfood_dev_pwd@localhost:5432/rapidfood',
  max: 10,
  connectionTimeoutMillis: 5000,
});

async function migrate() {
  const fs = require('fs');
  const path = require('path');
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

module.exports = { pool, migrate };
