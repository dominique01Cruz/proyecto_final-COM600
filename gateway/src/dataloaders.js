const DataLoader = require('dataloader');

function crearDataloaders(dataSources) {
  return {
    clientePorId: new DataLoader(async (ids) => {
      const clientes = await dataSources.clientes.obtenerClientes(ids);
      const mapa = new Map(clientes.map((c) => [Number(c.id), c]));
      return ids.map((id) => mapa.get(Number(id)) || null);
    }),
    restaurantePorId: new DataLoader(async (ids) => {
      const restaurantes = await dataSources.restaurantes.obtenerRestaurantes(ids);
      const mapa = new Map(restaurantes.map((r) => [String(r._id), r]));
      return ids.map((id) => mapa.get(String(id)) || null);
    }),
  };
}

module.exports = { crearDataloaders };
