require('./tracing');
const express = require('express');
const cors = require('cors');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const { ApolloServerPluginDrainHttpServer } = require('@apollo/server/plugin/drainHttpServer');
const http = require('http');
const logger = require('./logger');
const { typeDefs } = require('./schema');
const { resolvers } = require('./resolvers');
const { extraerToken, verificarUsuario } = require('./auth');
const { crearDataloaders } = require('./dataloaders');
const { ClientesAPI } = require('./dataSources/clientes');
const { RestaurantesAPI } = require('./dataSources/restaurantes');
const { PedidosAPI } = require('./dataSources/pedidos');
const { middlewareMetricas, exporter, consultasGraphqlTotal } = require('./metrics');

const app = express();
const httpServer = http.createServer(app);

const server = new ApolloServer({
  typeDefs,
  resolvers,
  plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
});

async function main() {
  await server.start();

  app.disable('x-powered-by');
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));
  app.use(middlewareMetricas);

  app.get('/health', (_req, res) =>
    res.json({ status: 'ok', servicio: 'gateway', graphql: '/graphql' })
  );
  app.get('/metrics', exporter);

  app.use(
    '/graphql',
    expressMiddleware(server, {
      context: async ({ req }) => {
        const token = extraerToken(req);
        const user = token ? verificarUsuario(token) : null;
        if (req.body && req.body.operationName) {
          consultasGraphqlTotal.inc({
            operacion: req.body.operationName,
            service: process.env.OTEL_SERVICE_NAME || 'gateway',
          });
        }
        const dataSources = {
          clientes: new ClientesAPI({ token }),
          restaurantes: new RestaurantesAPI({ token }),
          pedidos: new PedidosAPI({ token }),
        };
        return { token, user, dataSources, dataloaders: crearDataloaders(dataSources) };
      },
    })
  );

  app.get('/', (_req, res) =>
    res.json({
      servicio: 'gateway-graphql',
      graphql: '/graphql',
      salud: '/health',
      metricas: '/metrics',
    })
  );

  const puerto = Number(process.env.PORT || 4000);
  httpServer.listen(puerto, () => {
    logger.info({ puerto }, 'gateway GraphQL escuchando');
  });

  const cerrar = () => {
    httpServer.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  };
  process.on('SIGTERM', cerrar);
  process.on('SIGINT', cerrar);
}

main().catch((err) => {
  logger.error({ err: err.message, stack: err.stack }, 'arranque fallido');
  process.exit(1);
});
