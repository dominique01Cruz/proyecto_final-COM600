const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const { pool } = require('../db');
const logger = require('../logger');

const PROTO = path.join(__dirname, 'clientes.proto');

function iniciarServidorGrpc() {
  const def = protoLoader.loadSync(PROTO, {
    keepCase: true,
    longs: Number,
    enums: String,
    defaults: true,
    oneofs: true,
  });
  const proto = grpc.loadPackageDefinition(def).rapidfood;

  const servidor = new grpc.Server();
  servidor.addService(proto.ClienteService.service, {
    ValidarCliente: async (call, callback) => {
      try {
        const { rows } = await pool.query(
          'SELECT id, nombre, email, rol FROM clientes WHERE id = $1',
          [Number(call.request.cliente_id)]
        );
        if (rows.length === 0) {
          return callback({
            code: grpc.status.NOT_FOUND,
            message: 'cliente no encontrado',
          });
        }
        const c = rows[0];
        return callback(null, {
          valido: true,
          cliente_id: c.id,
          nombre: c.nombre,
          email: c.email,
          rol: c.rol,
          mensaje: 'cliente valido',
          codigo_estado: 200,
        });
      } catch (err) {
        logger.error({ err: err.message }, 'error en ValidarCliente gRPC');
        return callback({ code: grpc.status.INTERNAL, message: 'error interno' });
      }
    },
  });

  const puerto = process.env.GRPC_PORT || '50051';
  servidor.bindAsync(`0.0.0.0:${puerto}`, grpc.ServerCredentials.createInsecure(), (err) => {
    if (err) {
      logger.error({ err: err.message }, 'no se pudo iniciar el servidor gRPC');
      process.exit(1);
    }
    logger.info({ puerto }, 'gRPC ClienteService escuchando');
  });
}

module.exports = { iniciarServidorGrpc };
