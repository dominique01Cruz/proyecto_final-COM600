const { RESTDataSource } = require('@apollo/datasource-rest');

class PedidosAPI extends RESTDataSource {
  constructor({ token }) {
    super();
    this.baseURL = process.env.PEDIDOS_URL || 'http://ms-pedidos:3003';
    this.token = token;
  }

  willSendRequest(_path, request) {
    if (this.token) {
      if (typeof request.headers?.set === 'function') {
        request.headers.set('authorization', `Bearer ${this.token}`);
      } else if (request.headers) {
        request.headers.authorization = `Bearer ${this.token}`;
      }
    }
  }

  async obtenerPedido(id) {
    return this.get(`/v1/pedidos/${id}`);
  }

  async listarPedidos({ clienteId, pagina = 1, limite = 20 } = {}) {
    const params = new URLSearchParams({ pagina: String(pagina), limite: String(limite) });
    if (clienteId) params.set('clienteId', String(clienteId));
    const respuesta = await this.get(`/v1/pedidos?${params.toString()}`);
    return respuesta.content || [];
  }

  async crearPedido(input) {
    const cuerpo = {
      restauranteId: input.restauranteId,
      items: input.items,
      total: input.total,
    };
    return this.post('/v1/pedidos', { body: cuerpo });
  }

  async cancelarPedido(id) {
    return this.patch(`/v1/pedidos/${id}/cancelar`);
  }
}

module.exports = { PedidosAPI };
