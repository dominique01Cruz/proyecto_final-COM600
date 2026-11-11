const bcrypt = require('bcrypt');
const { pool } = require('../src/db');
const logger = require('../src/logger');

const PASSWORD_DEMO = 'RapidFood123!';
const COST = 12;

const DEMO = [
  { nombre: 'Cliente Demo', email: 'cliente@rapidfood.com', rol: 'cliente', direccion: 'Av. Hernando Siles 123, La Paz' },
  { nombre: 'Restaurante Demo', email: 'restaurante@rapidfood.com', rol: 'restaurante', direccion: 'Calle Sucre 45, Sucre' },
  { nombre: 'Admin Demo', email: 'admin@rapidfood.com', rol: 'admin', direccion: 'Campus USFX' },
];

const NOMBRES = ['Juan', 'Maria', 'Pedro', 'Ana', 'Luis', 'Carmen', 'Jose', 'Lucia', 'Diego', 'Sofia', 'Pablo', 'Elena', 'Andres', 'Valeria', 'Marcos', 'Teresa', 'Fernando', 'Adriana', 'Ricardo', 'Marta', 'Gabriel', 'Natalia', 'Ruben', 'Rosa', 'Ivan', 'Paola', 'Oscar', 'Jimena', 'Victor', 'Daniela', 'Hugo', 'Mariana', 'Esteban', 'Cecilia', 'Ramiro', 'Fabiola', 'Jorge', 'Karina', 'Mario', 'Ximena', 'Felipe', 'Silvia', 'Gonzalo', 'Monica', 'Samuel', 'Rocio', 'Bruno', 'Carla', 'Emilio', 'Patricia'];
const APELLIDOS = ['Garcia', 'Mamani', 'Quispe', 'Vargas', 'Flores', 'Cruz', 'Rojas', 'Condori', 'Chambi', 'Paredes', 'Mendoza', 'Torres', 'Choque', 'Vasquez', 'Fernandez', 'Campos', 'Salazar', 'Villarroel', 'Espinoza', 'Aguilar'];

function construirClientes() {
  const clientes = [...DEMO];
  for (let i = 0; i < 47; i += 1) {
    const nombre = NOMBRES[i % NOMBRES.length];
    const apellido = APELLIDOS[(i * 7) % APELLIDOS.length];
    clientes.push({
      nombre: `${nombre} ${apellido}`,
      email: `${nombre.toLowerCase()}.${apellido.toLowerCase()}${i + 1}@rapidfood.com`,
      rol: i % 5 === 0 ? 'restaurante' : 'cliente',
      direccion: `Calle ${(i * 13) % 200} #${(i % 90) + 1}, Sucre`,
    });
  }
  return clientes;
}

async function seedSiVacio() {
  const { contarClientes } = require('../src/db');
  const total = await contarClientes();
  if (total > 0) {
    logger.info({ total }, 'clientes ya existentes, seed omitido');
    return;
  }
  const passwordHash = await bcrypt.hash(PASSWORD_DEMO, COST);
  const clientes = construirClientes();
  let insertados = 0;
  for (const c of clientes) {
    await pool.query(
      `INSERT INTO clientes (nombre, email, password_hash, rol, direccion)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING`,
      [c.nombre, c.email, passwordHash, c.rol, c.direccion]
    );
    insertados += 1;
  }
  logger.info({ insertados }, 'seed de clientes completado');
}

if (require.main === module) {
  const { migrate } = require('../src/db');
  (async () => {
    await migrate();
    await seedSiVacio();
    await pool.end();
    process.exit(0);
  })().catch((err) => {
    logger.error({ err: err.message }, 'seed fallido');
    process.exit(1);
  });
}

module.exports = { seedSiVacio, PASSWORD_DEMO };
