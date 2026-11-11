import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { RestaurantesService } from './restaurantes.service';
import {
  CrearRestauranteDto,
  ActualizarRestauranteDto,
  ProductoDto,
  ListarRestaurantesQueryDto,
  CambiarEstadoProductoDto,
} from './restaurante.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('restaurantes')
@Controller('restaurantes')
export class RestaurantesController {
  constructor(private readonly service: RestaurantesService) {}

  @Get()
  @ApiOperation({ summary: 'Lista restaurantes (publico) con paginacion y filtros' })
  @ApiQuery({ name: 'pagina', required: false, type: Number })
  @ApiQuery({ name: 'limite', required: false, type: Number })
  @ApiQuery({ name: 'ciudad', required: false, type: String })
  @ApiQuery({ name: 'cocina', required: false, type: String })
  @ApiQuery({ name: 'nombre', required: false, type: String })
  @ApiQuery({ name: 'ids', required: false, description: 'ids separados por coma (carga por lotes del BFF)' })
  listar(@Query() q: ListarRestaurantesQueryDto) {
    return this.service.listar({
      pagina: q.pagina,
      limite: q.limite,
      ciudad: q.ciudad,
      cocina: q.cocina,
      nombre: q.nombre,
      ids: q.ids ? String(q.ids).split(',').filter(Boolean) : undefined,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtiene un restaurante (publico)' })
  obtener(@Param('id') id: string) {
    return this.service.obtener(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Crea un restaurante (admin)' })
  crear(@Body() dto: CrearRestauranteDto) {
    return this.service.crear(dto);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'restaurante')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Actualiza un restaurante (admin/restaurante)' })
  actualizar(@Param('id') id: string, @Body() dto: ActualizarRestauranteDto) {
    return this.service.actualizar(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Elimina un restaurante (admin)' })
  async eliminar(@Param('id') id: string): Promise<void> {
    await this.service.eliminar(id);
  }

  @Get(':id/menu')
  @ApiOperation({ summary: 'Lista el menu de un restaurante (publico)' })
  menu(@Param('id') id: string) {
    return this.service.listarMenu(id);
  }

  @Post(':id/menu')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'restaurante')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Agrega un producto al menu (admin/restaurante)' })
  agregarProducto(@Param('id') id: string, @Body() dto: ProductoDto) {
    return this.service.agregarProducto(id, dto);
  }

  @Patch(':id/menu/:productoId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'restaurante')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Edita un producto del menu (admin/restaurante)' })
  actualizarProducto(
    @Param('id') id: string,
    @Param('productoId') productoId: string,
    @Body() dto: ProductoDto,
  ) {
    return this.service.actualizarProducto(id, productoId, dto);
  }

  @Delete(':id/menu/:productoId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'restaurante')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Elimina un producto del menu (admin/restaurante)' })
  eliminarProducto(@Param('id') id: string, @Param('productoId') productoId: string) {
    return this.service.eliminarProducto(id, productoId);
  }

  @Patch(':id/menu/:productoId/disponibilidad')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'restaurante')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Activa/desactiva un producto (admin/restaurante)' })
  cambiarDisponibilidad(
    @Param('id') id: string,
    @Param('productoId') productoId: string,
    @Body() dto: CambiarEstadoProductoDto,
  ) {
    return this.service.actualizarProducto(id, productoId, {
      disponible: dto.disponible,
    });
  }
}
