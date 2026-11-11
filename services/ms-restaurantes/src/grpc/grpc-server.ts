import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import * as path from 'path';
import { RestaurantesService } from '../restaurantes/restaurantes.service';

const PROTO = path.join(process.cwd(), 'proto', 'stock.proto');

export function iniciarServidorGrpc(service: RestaurantesService): void {
  const def = protoLoader.loadSync(PROTO, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  });
  const proto = grpc.loadPackageDefinition(def).rapidfood as unknown as {
    StockService: { service: grpc.ServiceDefinition };
  };

  interface StockReq {
    restaurante_id: string;
    items: Array<{ producto: string; cantidad: number }>;
  }
  interface StockResp {
    disponible: boolean;
    restaurante_id: string;
    mensaje: string;
    codigo_estado: number;
  }

  const servidor = new grpc.Server();
  servidor.addService(proto.StockService.service, {
    ValidarStock: async (
      call: grpc.ServerUnaryCall<StockReq, StockResp>,
      callback: grpc.sendUnaryData<StockResp>,
    ) => {
      try {
        const resultado = await service.validarStock(call.request.restaurante_id, call.request.items);
        callback(null, {
          disponible: resultado.disponible,
          restaurante_id: call.request.restaurante_id,
          mensaje: resultado.mensaje,
          codigo_estado: resultado.disponible ? 200 : 409,
        });
      } catch {
        callback({
          code: grpc.status.INTERNAL,
          message: 'error interno validando stock',
        });
      }
    },
  });

  const puerto = process.env.GRPC_PORT || '50052';
  servidor.bindAsync(`0.0.0.0:${puerto}`, grpc.ServerCredentials.createInsecure(), (err) => {
    if (err) {
      process.stderr.write(`gRPC no pudo iniciar: ${err.message}\n`);
      process.exit(1);
    }
    process.stdout.write(`gRPC StockService escuchando en ${puerto}\n`);
  });
}
