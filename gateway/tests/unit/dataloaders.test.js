const { crearDataloaders } = require('../../src/dataloaders');

describe('dataloaders del gateway (solucion N+1)', () => {
  test('clientePorId agrupa varios ids en una sola llamada y preserva el orden', async () => {
    const obtenerClientes = jest.fn().mockResolvedValue([
      { id: 1, nombre: 'Ana' },
      { id: 2, nombre: 'Luis' },
    ]);
    const loaders = crearDataloaders({
      clientes: { obtenerClientes },
      restaurantes: { obtenerRestaurantes: jest.fn() },
    });

    const [ana, luis, ausente] = await Promise.all([
      loaders.clientePorId.load(1),
      loaders.clientePorId.load(2),
      loaders.clientePorId.load(99),
    ]);

    expect(obtenerClientes).toHaveBeenCalledTimes(1);
    expect(obtenerClientes).toHaveBeenCalledWith([1, 2, 99]);
    expect(ana.nombre).toBe('Ana');
    expect(luis.nombre).toBe('Luis');
    expect(ausente).toBeNull();
  });

  test('restaurantePorId agrupa y devuelve null para ids desconocidos', async () => {
    const obtenerRestaurantes = jest.fn().mockResolvedValue([
      { _id: 'abc', nombre: 'Pizzeria' },
    ]);
    const loaders = crearDataloaders({
      clientes: { obtenerClientes: jest.fn() },
      restaurantes: { obtenerRestaurantes },
    });

    const [pizzeria, ausente] = await Promise.all([
      loaders.restaurantePorId.load('abc'),
      loaders.restaurantePorId.load('xyz'),
    ]);

    expect(obtenerRestaurantes).toHaveBeenCalledTimes(1);
    expect(obtenerRestaurantes).toHaveBeenCalledWith(['abc', 'xyz']);
    expect(pizzeria.nombre).toBe('Pizzeria');
    expect(ausente).toBeNull();
  });
});
