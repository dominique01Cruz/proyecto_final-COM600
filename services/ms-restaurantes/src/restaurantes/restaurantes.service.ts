import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Restaurante,
  RestauranteDocument,
} from './restaurante.schema';
import {
  CrearRestauranteDto,
  ActualizarRestauranteDto,
  ProductoDto,
} from './restaurante.dto';

export interface PaginaRestaurantes {
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
  resultados: RestauranteDocument[];
}

@Injectable()
export class RestaurantesService {
  constructor(
    @InjectModel(Restaurante.name)
    private readonly modelo: Model<RestauranteDocument>,
  ) {}

  async listar(filtros: {
    pagina?: number;
    limite?: number;
    ciudad?: string;
    cocina?: string;
    nombre?: string;
    ids?: string[];
  }): Promise<PaginaRestaurantes | { resultados: RestauranteDocument[] }> {
    const consulta: Record<string, unknown> = { activo: true };

    if (filtros.ids && filtros.ids.length > 0) {
      const idsValidos = filtros.ids.filter((id) => Types.ObjectId.isValid(id));
      if (idsValidos.length === 0) {
        return { resultados: [] };
      }
      consulta._id = { $in: idsValidos.map((id) => new Types.ObjectId(id)) };
      const resultados = await this.modelo.find(consulta).exec();
      return { resultados };
    }

    if (filtros.ciudad) consulta.ciudad = { $regex: filtros.ciudad, $options: 'i' };
    if (filtros.cocina) consulta.cocina = { $regex: filtros.cocina, $options: 'i' };
    if (filtros.nombre) consulta.nombre = { $regex: filtros.nombre, $options: 'i' };

    const pagina = Math.max(1, filtros.pagina || 1);
    const limite = Math.min(100, Math.max(1, filtros.limite || 10));
    const [resultados, total] = await Promise.all([
      this.modelo
        .find(consulta)
        .sort({ destacado: -1, nombre: 1 })
        .skip((pagina - 1) * limite)
        .limit(limite)
        .exec(),
      this.modelo.countDocuments(consulta).exec(),
    ]);
    return {
      total,
      pagina,
      limite,
      totalPaginas: Math.ceil(total / limite),
      resultados,
    };
  }

  async obtener(id: string): Promise<RestauranteDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Restaurante no encontrado');
    }
    const restaurante = await this.modelo.findById(id).exec();
    if (!restaurante) {
      throw new NotFoundException('Restaurante no encontrado');
    }
    return restaurante;
  }

  async crear(dto: CrearRestauranteDto): Promise<RestauranteDocument> {
    const creado = await this.modelo.create({
      nombre: dto.nombre,
      ciudad: dto.ciudad,
      cocina: dto.cocina,
      descripcion: dto.descripcion,
      menu: dto.menu || [],
    });
    return creado;
  }

  async actualizar(id: string, dto: ActualizarRestauranteDto): Promise<RestauranteDocument> {
    const actualizado = await this.modelo
      .findByIdAndUpdate(id, { $set: dto }, { new: true })
      .exec();
    if (!actualizado) {
      throw new NotFoundException('Restaurante no encontrado');
    }
    return actualizado;
  }

  async eliminar(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Restaurante no encontrado');
    }
    const resultado = await this.modelo.deleteOne({ _id: id }).exec();
    if (resultado.deletedCount === 0) {
      throw new NotFoundException('Restaurante no encontrado');
    }
  }

  async listarMenu(id: string): Promise<{ restauranteId: string; menu: unknown[] }> {
    const restaurante = await this.obtener(id);
    return { restauranteId: restaurante.id, menu: restaurante.menu };
  }

  async agregarProducto(id: string, producto: ProductoDto): Promise<RestauranteDocument> {
    const restaurante = await this.obtener(id);
    if (restaurante.menu.some((p) => p.nombre === producto.nombre)) {
      throw new ConflictException('El producto ya existe en el menu');
    }
    restaurante.menu.push({
      nombre: producto.nombre,
      precio: producto.precio,
      stock: producto.stock ?? 0,
      disponible: producto.disponible ?? true,
      descripcion: producto.descripcion,
    });
    return restaurante.save();
  }

  async actualizarProducto(
    id: string,
    productoId: string,
    cambios: Partial<ProductoDto>,
  ): Promise<RestauranteDocument> {
    const restaurante = await this.obtener(id);
    const producto = (restaurante.menu as any).id(productoId) as
      | (typeof restaurante.menu)[number]
      | null;
    if (!producto) {
      throw new NotFoundException('Producto no encontrado');
    }
    if (cambios.nombre !== undefined) producto.nombre = cambios.nombre;
    if (cambios.precio !== undefined) producto.precio = cambios.precio;
    if (cambios.stock !== undefined) producto.stock = cambios.stock;
    if (cambios.disponible !== undefined) producto.disponible = cambios.disponible;
    if (cambios.descripcion !== undefined) producto.descripcion = cambios.descripcion;
    return restaurante.save();
  }

  async eliminarProducto(id: string, productoId: string): Promise<RestauranteDocument> {
    const restaurante = await this.obtener(id);
    const producto = (restaurante.menu as any).id(productoId) as
      | ((typeof restaurante.menu)[number] & { deleteOne: () => unknown })
      | null;
    if (!producto) {
      throw new NotFoundException('Producto no encontrado');
    }
    producto.deleteOne();
    return restaurante.save();
  }

  async validarStock(
    restauranteId: string,
    items: Array<{ producto: string; cantidad: number }>,
  ): Promise<{ disponible: boolean; mensaje: string }> {
    if (!Types.ObjectId.isValid(restauranteId)) {
      return { disponible: false, mensaje: 'restaurante no encontrado' };
    }
    const restaurante = await this.modelo.findById(restauranteId).exec();
    if (!restaurante) {
      return { disponible: false, mensaje: 'restaurante no encontrado' };
    }
    for (const item of items) {
      const producto = restaurante.menu.find((p) => p.nombre === item.producto);
      if (!producto) {
        return { disponible: false, mensaje: `producto no disponible: ${item.producto}` };
      }
      if (!producto.disponible || producto.stock < item.cantidad) {
        return { disponible: false, mensaje: `stock insuficiente para: ${item.producto}` };
      }
    }
    return { disponible: true, mensaje: 'stock disponible' };
  }
}
