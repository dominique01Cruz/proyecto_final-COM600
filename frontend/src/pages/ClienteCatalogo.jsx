import { useState } from 'react';
import { useQuery, useMutation, gql } from '@apollo/client';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const RESTAURANTES = gql`
  query Restaurantes($pagina: Int, $limite: Int, $ciudad: String, $cocina: String) {
    restaurantes(pagina: $pagina, limite: $limite, ciudad: $ciudad, cocina: $cocina) {
      total
      pagina
      limite
      resultados {
        id
        nombre
        ciudad
        cocina
        menu {
          id
          nombre
          precio
          stock
          disponible
        }
      }
    }
  }
`;

const CREAR_PEDIDO = gql`
  mutation CrearPedido($input: CrearPedidoInput!) {
    crearPedido(input: $input) {
      id
      estado
      total
    }
  }
`;

export default function ClienteCatalogo() {
  const { user, logout } = useAuth();
  const [ciudad, setCiudad] = useState('');
  const [cocina, setCocina] = useState('');
  const [carrito, setCarrito] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const { data, loading, error } = useQuery(RESTAURANTES, {
    variables: { pagina: 1, limite: 20, ciudad: ciudad || null, cocina: cocina || null },
  });
  const [crearPedido, { loading: creando }] = useMutation(CREAR_PEDIDO, {
    onCompleted: (res) => {
      setMensaje(`Pedido #${res.crearPedido.id} creado en estado ${res.crearPedido.estado}`);
      setCarrito([]);
    },
    onError: (err) => setMensaje(`Error al crear el pedido: ${err.message}`),
  });

  function agregarAlCarrito(restaurante, producto) {
    const linea = {
      producto: producto.nombre,
      cantidad: 1,
      precioUnitario: producto.precio,
      restauranteId: restaurante.id,
      restauranteNombre: restaurante.nombre,
    };
    setCarrito((actual) => {
      const existente = actual.find(
        (l) => l.producto === linea.producto && l.restauranteId === linea.restauranteId
      );
      if (existente) {
        return actual.map((l) =>
          l === existente ? { ...l, cantidad: l.cantidad + 1 } : l
        );
      }
      return [...actual, linea];
    });
  }

  const total = carrito.reduce((suma, l) => suma + l.cantidad * l.precioUnitario, 0);

  async function confirmarPedido() {
    if (carrito.length === 0) return;
    setMensaje('');
    const primer = carrito[0];
    await crearPedido({
      variables: {
        input: {
          restauranteId: primer.restauranteId,
          items: carrito.map(({ producto, cantidad, precioUnitario }) => ({
            producto,
            cantidad,
            precioUnitario,
          })),
          total: Math.round(total * 100) / 100,
        },
      },
    });
  }

  return (
    <div style={estilos.pagina}>
      <header style={estilos.cabecera}>
        <h2>Catalogo - {user.nombre}</h2>
        <nav style={estilos.nav}>
          <Link to="/cliente/pedidos" style={estilos.enlace}>Mis pedidos</Link>
          <button onClick={logout} style={estilos.botonSecundario}>Salir</button>
        </nav>
      </header>
      <div style={estilos.filtros}>
        <input
          placeholder="Filtrar por ciudad"
          value={ciudad}
          onChange={(e) => setCiudad(e.target.value)}
          style={estilos.entrada}
        />
        <input
          placeholder="Filtrar por cocina"
          value={cocina}
          onChange={(e) => setCocina(e.target.value)}
          style={estilos.entrada}
        />
      </div>
      {loading && <p>Cargando restaurantes...</p>}
      {error && <p style={estilos.error}>Error: {error.message}</p>}
      {data && (
        <div style={estilos.grilla}>
          {data.restaurantes.resultados.map((r) => (
            <div key={r.id} style={estilos.tarjeta}>
              <h3>{r.nombre}</h3>
              <p style={estilos.meta}>
                {r.ciudad} - {r.cocina}
              </p>
              <ul style={estilos.menu}>
                {(r.menu || []).map((p) => (
                  <li key={p.id || p.nombre} style={estilos.itemMenu}>
                    <span>
                      {p.nombre} - Bs {p.precio.toFixed(2)}
                      {!p.disponible && <em> (agotado)</em>}
                    </span>
                    <button
                      disabled={!p.disponible}
                      onClick={() => agregarAlCarrito(r, p)}
                      style={estilos.botonAgregar}
                    >
                      Agregar
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      {carrito.length > 0 && (
        <div style={estilos.carrito}>
          <h3>Carrito</h3>
          <ul>
            {carrito.map((l, i) => (
              <li key={i}>
                {l.cantidad} x {l.producto} - Bs {(l.cantidad * l.precioUnitario).toFixed(2)} ({l.restauranteNombre})
              </li>
            ))}
          </ul>
          <p>
            <strong>Total: Bs {total.toFixed(2)}</strong>
          </p>
          <button onClick={confirmarPedido} disabled={creando} style={estilos.botonPrimario}>
            {creando ? 'Creando pedido...' : 'Confirmar pedido'}
          </button>
        </div>
      )}
      {mensaje && <p style={estilos.mensaje}>{mensaje}</p>}
    </div>
  );
}

const estilos = {
  pagina: { fontFamily: 'system-ui, sans-serif', padding: 16, maxWidth: 1100, margin: '0 auto' },
  cabecera: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  nav: { display: 'flex', gap: 12, alignItems: 'center' },
  enlace: { color: '#ea580c', textDecoration: 'none', fontWeight: 600 },
  filtros: { display: 'flex', gap: 8, margin: '12px 0' },
  entrada: { padding: 8, borderRadius: 6, border: '1px solid #ccc' },
  grilla: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 },
  tarjeta: { border: '1px solid #eee', borderRadius: 10, padding: 14, background: '#fff' },
  meta: { color: '#666', fontSize: 13 },
  menu: { listStyle: 'none', padding: 0 },
  itemMenu: { display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 14 },
  botonAgregar: { background: '#ea580c', color: 'white', border: 'none', borderRadius: 5, padding: '4px 10px', cursor: 'pointer' },
  carrito: {
    position: 'fixed',
    right: 20,
    bottom: 20,
    background: 'white',
    border: '2px solid #ea580c',
    borderRadius: 10,
    padding: 16,
    width: 320,
    boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
  },
  botonPrimario: { width: '100%', padding: 10, background: '#ea580c', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 15 },
  botonSecundario: { padding: '6px 12px', background: '#eee', border: 'none', borderRadius: 6, cursor: 'pointer' },
  error: { color: '#dc2626' },
  mensaje: { background: '#ecfdf5', border: '1px solid #6ee7b7', padding: 10, borderRadius: 8 },
};
