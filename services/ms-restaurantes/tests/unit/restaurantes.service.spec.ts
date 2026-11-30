import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { RestaurantesService } from '../../src/restaurantes/restaurantes.service';
import { Restaurante } from '../../src/restaurantes/restaurante.schema';

describe('RestaurantesService (reglas de negocio)', () => {
  let service: RestaurantesService;
  const ejecutarFind = jest.fn();
  const ejecutarFindById = jest.fn();
  const ejecutarCount = jest.fn();
  const ejecutarDelete = jest.fn();
  const find = jest.fn();
  const findById = jest.fn();
  const countDocuments = jest.fn();
  const deleteOne = jest.fn();

  beforeEach(async () => {
    jest.clearAllMocks();
    find.mockReturnValue({
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      exec: ejecutarFind,
    });
    findById.mockReturnValue({ exec: ejecutarFindById });
    countDocuments.mockReturnValue({ exec: ejecutarCount });
    deleteOne.mockReturnValue({ exec: ejecutarDelete });

    const modeloMock = {
      find,
      findById,
      countDocuments,
      deleteOne,
      create: jest.fn(),
      findByIdAndUpdate: jest.fn(),
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RestaurantesService,
        { provide: getModelToken(Restaurante.name), useValue: modeloMock },
      ],
    }).compile();
    service = module.get(RestaurantesService);
  });

  test('listar aplica filtros de ciudad y cocina', async () => {
    ejecutarFind.mockResolvedValue([{ nombre: 'X' }]);
    ejecutarCount.mockResolvedValue(1);
    const pagina = await service.listar({ pagina: 1, limite: 5, ciudad: 'Sucre', cocina: 'Pizza' });
    expect(find).toHaveBeenCalledWith({
      activo: true,
      ciudad: { $regex: 'Sucre', $options: 'i' },
      cocina: { $regex: 'Pizza', $options: 'i' },
    });
    expect((pagina as { total: number }).total).toBe(1);
  });

  test('obtener lanza NotFoundException con id invalido', async () => {
    await expect(service.obtener('id-no-valido')).rejects.toBeInstanceOf(NotFoundException);
  });

  test('agregarProducto rechaza producto duplicado en el menu', async () => {
    const guardado = {
      id: 'abc',
      menu: [{ nombre: 'Pizza', precio: 30, stock: 5 }],
      save: jest.fn(),
    };
    ejecutarFindById.mockResolvedValue(guardado);
    await expect(
      service.agregarProducto('507f1f77bcf86cd799439011', { nombre: 'Pizza', precio: 35 }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(guardado.save).not.toHaveBeenCalled();
  });

  test('agregarProducto agrega producto nuevo y guarda', async () => {
    const guardado = {
      id: 'abc',
      menu: [{ nombre: 'Pizza', precio: 30, stock: 5 }],
      save: jest.fn().mockResolvedValue(true),
    };
    ejecutarFindById.mockResolvedValue(guardado);
    await service.agregarProducto('507f1f77bcf86cd799439011', {
      nombre: 'Refresco',
      precio: 8,
      stock: 20,
    });
    expect(guardado.menu).toHaveLength(2);
    expect(guardado.save).toHaveBeenCalled();
  });

  test('validarStock rechaza cuando falta stock', async () => {
    ejecutarFindById.mockResolvedValue({
      menu: [{ nombre: 'Pizza', precio: 30, stock: 2, disponible: true }],
    });
    const resultado = await service.validarStock('507f1f77bcf86cd799439011', [
      { producto: 'Pizza', cantidad: 5 },
    ]);
    expect(resultado.disponible).toBe(false);
    expect(resultado.mensaje).toMatch(/stock insuficiente/);
  });

  test('validarStock acepta cuando hay stock suficiente', async () => {
    ejecutarFindById.mockResolvedValue({
      menu: [{ nombre: 'Pizza', precio: 30, stock: 10, disponible: true }],
    });
    const resultado = await service.validarStock('507f1f77bcf86cd799439011', [
      { producto: 'Pizza', cantidad: 3 },
    ]);
    expect(resultado.disponible).toBe(true);
  });

  test('validarStock rechaza producto inexistente', async () => {
    ejecutarFindById.mockResolvedValue({
      menu: [{ nombre: 'Pizza', precio: 30, stock: 10, disponible: true }],
    });
    const resultado = await service.validarStock('507f1f77bcf86cd799439011', [
      { producto: 'Sushi', cantidad: 1 },
    ]);
    expect(resultado.disponible).toBe(false);
    expect(resultado.mensaje).toMatch(/no disponible/);
  });

  test('eliminar lanza NotFoundException si no existe', async () => {
    ejecutarDelete.mockResolvedValue({ deletedCount: 0 });
    await expect(service.eliminar('507f1f77bcf86cd799439011')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
