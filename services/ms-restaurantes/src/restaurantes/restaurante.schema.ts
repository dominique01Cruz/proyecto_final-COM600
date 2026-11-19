import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ timestamps: false })
export class Producto {
  @Prop({ required: true })
  nombre: string;

  @Prop({ required: true })
  precio: number;

  @Prop({ default: 0 })
  stock: number;

  @Prop({ default: true })
  disponible: boolean;

  @Prop()
  descripcion?: string;
}

export const ProductoSchema = SchemaFactory.createForClass(Producto);

export type RestauranteDocument = HydratedDocument<Restaurante>;

@Schema({ timestamps: true, collection: 'restaurantes' })
export class Restaurante {
  @Prop({ required: true })
  nombre: string;

  @Prop({ required: true, index: true })
  ciudad: string;

  @Prop({ required: true, index: true })
  cocina: string;

  @Prop()
  descripcion?: string;

  @Prop({ default: true })
  activo: boolean;

  @Prop({ default: 0, index: true })
  destacado?: number;

  @Prop({ type: [ProductoSchema], default: [] })
  menu: Producto[];
}

export const RestauranteSchema = SchemaFactory.createForClass(Restaurante);
