import { Controller, Get, Header, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { register, SERVICE_NAME } from './metrics.service';

@ApiTags('sistema')
@Controller()
export class MetricsController {
  @Get('metrics')
  @Header('Content-Type', 'text/plain')
  @ApiOperation({ summary: 'Metricas Prometheus' })
  async metricas(@Res() res: Response) {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  }

  @Get('servicio')
  nombreServicio() {
    return { servicio: SERVICE_NAME };
  }
}
