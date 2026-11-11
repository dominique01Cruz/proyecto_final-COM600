import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as fs from 'fs';
import * as path from 'path';
import { AppModule } from './app.module';
import { iniciarServidorGrpc } from './grpc/grpc-server';
import { RestaurantesService } from './restaurantes/restaurantes.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.setGlobalPrefix('v1', {
    exclude: ['health', 'metrics', 'servicio', 'docs', 'openapi.yaml'],
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  let document: ReturnType<typeof SwaggerModule.createDocument>;
  const yaml = path.join(process.cwd(), 'openapi.yaml');
  if (fs.existsSync(yaml)) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const jsYaml = require('js-yaml');
    const spec = jsYaml.load(fs.readFileSync(yaml, 'utf8'));
    document = spec;
    SwaggerModule.setup('docs', app, spec, {});
  } else {
    const config = new DocumentBuilder()
      .setTitle('ms-restaurantes')
      .setDescription('CRUD de restaurantes y menus (MongoDB 7)')
      .setVersion('1.0.0')
      .addBearerAuth()
      .build();
    document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document);
  }

  app.getHttpAdapter().get('/openapi.yaml', (_req: unknown, res: { set: (a: string, b: string) => void; send: (c: string) => void }) => {
    res.set('Content-Type', 'application/yaml');
    res.send(fs.readFileSync(yaml, 'utf8'));
  });

  const restaurantesService = app.get(RestaurantesService);
  iniciarServidorGrpc(restaurantesService);

  await app.listen(Number(process.env.PORT || 3002));
}

bootstrap();
