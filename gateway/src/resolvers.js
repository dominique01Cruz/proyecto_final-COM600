const { GraphQLError } = require('graphql');

function exigirUsuario(contexto) {
  if (!contexto.user) {
    throw new GraphQLError('No autorizado: token requerido', {
      extensions: { code: 'UNAUTHORIZED' },
    });
  }
  return contexto.user;
}

function parsearItems(pedido) {
  if (!pedido) return null;
  if (typeof pedido.items === 'string') {
    try {
      return JSON.parse(pedido.items);
    } catch {
      return [];
    }
  }
  return pedido.items || [];
}

function mapearPedido(pedido) {
  if (!pedido) return null;
  return {
    id: String(pedido.id),
    clienteId: String(pedido.clienteId),
    restauranteId: String(pedido.restauranteId),
    items: parsearItems(pedido),
    total: Number(pedido.total),
    estado: pedido.estado,
    createdAt: pedido.createdAt || pedido.created_at || null,
  };
}

const resolvers = {
  Query: {
    pedidoConDetalle: async (_parent, { id }, contexto) => {
      exigirUsuario(contexto);
      const pedido = await contexto.dataSources.pedidos.obtenerPedido(id);
      if (!pedido) return null;
      const [cliente, restaurante] = await Promise.all([
        contexto.dataloaders.clientePorId.load(pedido.clienteId),
        contexto.dataloaders.restaurantePorId.load(pedido.restauranteId),
      ]);
      return {
        id: String(pedido.id),
        estado: pedido.estado,
        total: Number(pedido.total),
        items: parsearItems(pedido),
        createdAt: pedido.createdAt || pedido.created_at || null,
        cliente: cliente ? { id: String(cliente.id), nombre: cliente.nombre, email: cliente.email, rol: cliente.rol } : null,
        restaurante: restaurante
          ? {
              id: String(restaurante._id),
              nombre: restaurante.nombre,
              ciudad: restaurante.ciudad,
              cocina: restaurante.cocina,
              descripcion: restaurante.descripcion,
              menu: (restaurante.menu || []).map((p) => ({
                id: p._id ? String(p._id) : null,
                nombre: p.nombre,
                precio: Number(p.precio),
                stock: p.stock,
                disponible: p.disponible,
              })),
            }
          : null,
      };
    },
    pedidosCliente: async (_parent, { clienteId, pagina, limite }, contexto) => {
      const usuario = exigirUsuario(contexto);
      const idEfectivo = clienteId || usuario.id;
      const pedidos = await contexto.dataSources.pedidos.listarPedidos({
        clienteId: idEfectivo,
        pagina,
        limite,
      });
      return pedidos.map(mapearPedido);
    },
    restaurantes: async (_parent, { pagina, limite, ciudad, cocina, nombre }, contexto) => {
      const paginaRest = await contexto.dataSources.restaurantes.listar({
        pagina,
        limite,
        ciudad,
        cocina,
        nombre,
      });
      if (Array.isArray(paginaRest.resultados)) {
        return {
          total: paginaRest.total || paginaRest.resultados.length,
          pagina: paginaRest.pagina || pagina || 1,
          limite: paginaRest.limite || limite || 10,
          resultados: paginaRest.resultados.map((r) => ({
            id: String(r._id),
            nombre: r.nombre,
            ciudad: r.ciudad,
            cocina: r.cocina,
            descripcion: r.descripcion,
            menu: (r.menu || []).map((p) => ({
              id: p._id ? String(p._id) : null,
              nombre: p.nombre,
              precio: Number(p.precio),
              stock: p.stock,
              disponible: p.disponible,
            })),
          })),
        };
      }
      return { total: 0, pagina: pagina || 1, limite: limite || 10, resultados: [] };
    },
  },
  Mutation: {
    crearPedido: async (_parent, { input }, contexto) => {
      exigirUsuario(contexto);
      const pedido = await contexto.dataSources.pedidos.crearPedido(input);
      return mapearPedido(pedido);
    },
    cancelarPedido: async (_parent, { id }, contexto) => {
      exigirUsuario(contexto);
      const pedido = await contexto.dataSources.pedidos.cancelarPedido(id);
      return mapearPedido(pedido);
    },
  },
};

module.exports = { resolvers, mapearPedido, parsearItems };
