import { useQuery, gql } from '@apollo/client';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const PEDIDOS_CLIENTE = gql`
  query PedidosCliente($clienteId: ID) {
    pedidosCliente(clienteId: $clienteId) {
      id
      restauranteId
      items {
        producto
        cantidad
        precioUnitario
      }
      total
      estado
      createdAt
    }
  }
`;

export default function ClientePedidos() {
  const { user, logout } = useAuth();
  const { data, loading, error } = useQuery(PEDIDOS_CLIENTE, {
    variables: { clienteId: String(user.id) },
    pollInterval: 5000,
    fetchPolicy: 'network-only',
  });

  return (
    <div style={estilos.pagina}>
      <header style={estilos.cabecera}>
        <h2>Mis pedidos</h2>
        <nav style={estilos.nav}>
          <Link to="/cliente" style={estilos.enlace}>Catalogo</Link>
          <button onClick={logout} style={estilos.botonSecundario}>Salir</button>
        </nav>
      </header>
      {loading && <p>Cargando pedidos...</p>}
      {error && <p style={estilos.error}>Error: {error.message}</p>}
      {data && data.pedidosCliente.length === 0 && <p>Sin pedidos todavia.</p>}
      {data && (
        <ul style={estilos.lista}>
          {data.pedidosCliente.map((p) => (
            <li key={p.id} style={estilos.tarjeta}>
              <div style={estilos.fila}>
                <strong>Pedido #{p.id}</strong>
                <span style={estilos.estado(p.estado)}>{p.estado}</span>
              </div>
              <p style={estilos.meta}>Restaurante: {p.restauranteId}</p>
              <ul>
                {p.items.map((it, i) => (
                  <li key={i} style={estilos.item}>
                    {it.cantidad} x {it.producto} - Bs{' '}
                    {(it.cantidad * it.precioUnitario).toFixed(2)}
                  </li>
                ))}
              </ul>
              <p>
                <strong>Total: Bs {Number(p.total).toFixed(2)}</strong>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const estilos = {
  pagina: { fontFamily: 'system-ui, sans-serif', padding: 16, maxWidth: 800, margin: '0 auto' },
  cabecera: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  nav: { display: 'flex', gap: 12, alignItems: 'center' },
  enlace: { color: '#ea580c', textDecoration: 'none', fontWeight: 600 },
  botonSecundario: { padding: '6px 12px', background: '#eee', border: 'none', borderRadius: 6, cursor: 'pointer' },
  lista: { listStyle: 'none', padding: 0, display: 'grid', gap: 12 },
  tarjeta: { border: '1px solid #eee', borderRadius: 10, padding: 14, background: 'white' },
  fila: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  meta: { color: '#666', fontSize: 13 },
  item: { fontSize: 14, padding: '2px 0' },
  error: { color: '#dc2626' },
  estado: (estado) => ({
    background: estado === 'CONFIRMADO' ? '#dcfce7' : estado === 'CANCELADO' ? '#fee2e2' : '#fef9c3',
    color: estado === 'CONFIRMADO' ? '#166534' : estado === 'CANCELADO' ? '#991b1b' : '#854d0e',
    padding: '4px 10px',
    borderRadius: 999,
    fontSize: 13,
    fontWeight: 600,
  }),
};
