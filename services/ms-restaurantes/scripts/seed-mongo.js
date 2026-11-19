const mongoose = require('mongoose');

const URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/rapidfood';
const TOTAL = 10000;

const CIUDADES = ['Sucre', 'La Paz', 'Cochabamba', 'Santa Cruz', 'Oruro', 'Potosi', 'Tarija', 'Trinidad', 'Cobija'];
const COCINAS = ['Comida Rapida', 'Pollo Frito', 'Pizza', 'Comida Boliviana', 'Mariscos', 'Vegetariana', 'Tacos', 'Sushi', 'Parrillada'];
const ADJETIVOS = ['Sabroso', 'Dorado', 'Veloz', 'Delicioso', 'Picante', 'Criollo', 'Andino', 'Tropical', 'Real', 'Sabor'];
const SUSTANTIVOS = ['Bocado', 'Sarten', 'Fogon', 'Rincon', 'Tenedor', 'Grill', 'Meson', 'Antojo', 'Brasa', 'Cosecha'];

const PRODUCTOS = [
  { nombre: 'Hamburguesa Clasica', precio: 25.5 },
  { nombre: 'Hamburguesa Doble Queso', precio: 32.0 },
  { nombre: 'Pizza Familiar', precio: 60.0 },
  { nombre: 'Pizza Personal', precio: 30.0 },
  { nombre: 'Pollo Broaster (6 piezas)', precio: 48.0 },
  { nombre: 'Papas Fritas', precio: 12.0 },
  { nombre: 'Salchipapa', precio: 18.0 },
  { nombre: 'Taco al Pastor', precio: 15.0 },
  { nombre: 'Burrito', precio: 20.0 },
  { nombre: 'Silpancho', precio: 35.0 },
  { nombre: 'Pique Macho', precio: 55.0 },
  { nombre: 'Sopa de Mani', precio: 25.0 },
  { nombre: 'Sushi Roll (8 piezas)', precio: 40.0 },
  { nombre: 'Ceviche', precio: 38.0 },
  { nombre: 'Ensalada Cesar', precio: 22.0 },
  { nombre: 'Refresco 500ml', precio: 8.0 },
  { nombre: 'Jugo Natural', precio: 10.0 },
  { nombre: 'Helado Artesanal', precio: 14.0 },
];

function aleatorio(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function construirRestaurante(i) {
  const adj = ADJETIVOS[i % ADJETIVOS.length];
  const sus = SUSTANTIVOS[Math.floor(i / ADJETIVOS.length) % SUSTANTIVOS.length];
  const cocina = COCINAS[i % COCINAS.length];
  const ciudad = CIUDADES[Math.floor(i / 1200) % CIUDADES.length];

  const cantidadProductos = aleatorio(2, 5);
  const menu = [];
  for (let p = 0; p < cantidadProductos; p += 1) {
    const base = PRODUCTOS[(i + p * 7) % PRODUCTOS.length];
    menu.push({
      _id: new mongoose.Types.ObjectId(),
      nombre: base.nombre,
      precio: Math.round(base.precio * (0.9 + (i % 10) / 100) * 100) / 100,
      stock: aleatorio(5, 200),
      disponible: true,
      descripcion: `Especialidad de la casa (${cocina})`,
    });
  }

  return {
    nombre: `${adj} ${sus} ${i + 1}`,
    ciudad,
    cocina,
    descripcion: `Restaurante de ${cocina} en ${ciudad}`,
    activo: true,
    menu,
  };
}

async function main() {
  await mongoose.connect(URI, { serverSelectionTimeoutMS: 10000 });
  const restaurantes = mongoose.connection.db.collection('restaurantes');

  const existentes = await restaurantes.countDocuments();
  if (existentes >= TOTAL) {
    console.log(`Ya existen ${existentes} restaurantes, seed omitido`);
    try {
      require('./seed-platos-reales');
    } catch {
      await mongoose.disconnect();
      process.exit(0);
    }
    return;
  }

  console.log(`Insertando ${TOTAL} restaurantes...`);
  const lote = 1000;
  for (let i = 0; i < TOTAL; i += lote) {
    const docs = [];
    for (let j = i; j < Math.min(i + lote, TOTAL); j += 1) {
      docs.push(construirRestaurante(j));
    }
    await restaurantes.insertMany(docs, { ordered: false });
    console.log(`Insertados ${Math.min(i + lote, TOTAL)}/${TOTAL}`);
  }

  await restaurantes.createIndex({ ciudad: 1 });
  await restaurantes.createIndex({ cocina: 1 });
  console.log('Seed de 10.000 restaurantes completado');
  await mongoose.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed fallido:', err.message);
  process.exit(1);
});
