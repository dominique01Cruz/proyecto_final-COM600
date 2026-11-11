const { RESTDataSource } = require('@apollo/datasource-rest');

class ClientesAPI extends RESTDataSource {
  constructor({ token }) {
    super();
    this.baseURL = process.env.CLIENTES_URL || 'http://ms-clientes:3001';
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

  async obtenerCliente(id) {
    return this.get(`/v1/clientes/${id}`);
  }

  async obtenerClientes(ids) {
    const consulta = ids.map((id) => encodeURIComponent(id)).join(',');
    const { resultados } = await this.get(`/v1/clientes?ids=${consulta}`);
    return resultados || [];
  }
}

module.exports = { ClientesAPI };
