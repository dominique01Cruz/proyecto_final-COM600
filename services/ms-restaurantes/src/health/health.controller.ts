import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('sistema')
@Controller()
export class HealthController {
  constructor(@InjectConnection() private readonly conexion: Connection) {}

  @Get('health')
  @ApiOperation({ summary: 'Estado del servicio y su base de datos' })
  async salud() {
    try {
      await this.conexion.db?.admin().ping();
      return { status: 'ok', baseDeDatos: 'ok' };
    } catch {
      throw new ServiceUnavailableException({
        status: 'error',
        baseDeDatos: 'no disponible',
      });
    }
  }
}
