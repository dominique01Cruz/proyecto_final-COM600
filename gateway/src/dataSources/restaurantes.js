const { RESTDataSource } = require('@apollo/datasource-rest');

class RestaurantesAPI extends RESTDataSource {
  constructor({ token }) {
    super();
    this.baseURL = process.env.RESTAURANTES_URL || 'http://ms-restaurantes:3002';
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

  async listar({ pagina = 1, limite = 10, ciudad, cocina, nombre } = {}) {
    const params = new URLSearchParams({ pagina: String(pagina), limite: String(limite) });
    if (ciudad) params.set('ciudad', ciudad);
    if (cocina) params.set('cocina', cocina);
    if (nombre) params.set('nombre', nombre);
    return this.get(`/v1/restaurantes?${params.toString()}`);
  }

  async obtenerRestaurante(id) {
    return this.get(`/v1/restaurantes/${id}`);
  }

  async obtenerRestaurantes(ids) {
    const consulta = ids.map((id) => encodeURIComponent(id)).join(',');
    const respuesta = await this.get(`/v1/restaurantes?ids=${consulta}`);
    return respuesta.resultados || [];
  }
}

module.exports = { RestaurantesAPI };
