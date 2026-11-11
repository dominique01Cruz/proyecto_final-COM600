import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || '/api';

function token() {
  return localStorage.getItem('token') || '';
}

export default function RestaurantePedidos() {
  const { user, logout } = useAuth();
  const [pedidos, setPedidos] = useState([]);
  const [error, setError] = useState('');

  async function cargar() {
    try {
      const confirmados = await axios.get(
        `${API_URL}/pedidos/v1/pedidos?pagina=1&limite=50&estado=CONFIRMADO`,
        { headers: { Authorization: `Bearer ${token()}` } }
      );
      const enPreparacion = await axios.get(
        `${API_URL}/pedidos/v1/pedidos?pagina=1&limite=50&estado=EN_PREPARACION`,
        { headers: { Authorization: `Bearer ${token()}` } }
      );
      setPedidos([...(confirmados.data.content || []), ...(enPreparacion.data.content || [])]);
    } catch (e) {
      setError(`Error cargando pedidos: ${e.response?.data?.error || e.message}`);
    }
  }

  useEffect(() => {
    cargar();
    const intervalo = setInterval(cargar, 5000);
    return () => clearInterval(intervalo);
  }, []);

  async function cambiarEstado(id, estado) {
    setError('');
    try {
      await axios.patch(
        `${API_URL}/pedidos/v1/pedidos/${id}/estado`,
        { estado },
        { headers: { Authorization: `Bearer ${token()}` } }
      );
      cargar();
    } catch (e) {
      setError(`Error cambiando estado: ${e.response?.data?.error || e.message}`);
    }
  }

  return (
    <div style={estilos.pagina}>
      <header style={estilos.cabecera}>
        <h2>Pedidos entrantes - {user.nombre}</h2>
        <nav style={estilos.nav}>
          <Link to="/restaurante" style={estilos.enlace}>Mi menu</Link>
          <button onClick={logout} style={estilos.botonSecundario}>Salir</button>
        </nav>
      </header>
      {error && <p style={estilos.error}>{error}</p>}
      {pedidos.length === 0 && <p>Sin pedidos pendientes.</p>}
      <ul style={estilos.lista}>
        {pedidos.map((p) => (
          <li key={p.id} style={estilos.tarjeta}>
            <div style={estilos.fila}>
              <strong>Pedido #{p.id}</strong>
              <span style={estilos.estado}>{p.estado}</span>
            </div>
            <p style={estilos.meta}>Cliente: {p.clienteId} - Total: Bs {p.total}</p>
            <ul>
              {typeof p.items === 'string'
                ? JSON.parse(p.items || '[]').map((it, i) => (
                    <li key={i} style={estilos.item}>
                      {it.cantidad} x {it.producto}
                    </li>
                  ))
                : (p.items || []).map((it, i) => (
                    <li key={i} style={estilos.item}>
                      {it.cantidad} x {it.producto}
                    </li>
                  ))}
            </ul>
            {p.estado === 'CONFIRMADO' && (
              <button
                style={estilos.botonPrimario}
                onClick={() => cambiarEstado(p.id, 'EN_PREPARACION')}
              >
                Iniciar preparacion
              </button>
            )}
            {p.estado === 'EN_PREPARACION' && (
              <button
                style={estilos.botonPrimario}
                onClick={() => cambiarEstado(p.id, 'ENTREGADO')}
              >
                Marcar entregado
              </button>
            )}
          </li>
        ))}
      </ul>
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
  estado: { background: '#dcfce7', color: '#166534', padding: '4px 10px', borderRadius: 999, fontSize: 13, fontWeight: 600 },
  meta: { color: '#666', fontSize: 13 },
  item: { fontSize: 14, padding: '2px 0' },
  botonPrimario: { marginTop: 8, padding: '8px 16px', background: '#ea580c', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer' },
  error: { color: '#dc2626' },
};
