import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const PROMETHEUS_URL = import.meta.env.VITE_PROMETHEUS_URL || '/prometheus';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [metricas, setMetricas] = useState(null);
  const [error, setError] = useState('');

  async function consultar(query) {
    const r = await axios.get(`${PROMETHEUS_URL}/api/v1/query`, {
      params: { query },
    });
    const resultados = r.data?.data?.result || [];
    return resultados.reduce((suma, serie) => suma + Number(serie.value?.[1] || 0), 0);
  }

  useEffect(() => {
    (async () => {
      try {
        const [creados, confirmados, peticiones] = await Promise.all([
          consultar('sum(pedidos_creados_total)'),
          consultar('sum(pedidos_confirmados_total)'),
          consultar('sum(rate(http_requests_total[1m]))'),
        ]);
        setMetricas({ creados, confirmados, peticiones });
      } catch (e) {
        setError(`No se pudo consultar Prometheus: ${e.message}`);
      }
    })();
  }, []);

  return (
    <div style={estilos.pagina}>
      <header style={estilos.cabecera}>
        <h2>Tablero admin - {user.nombre}</h2>
        <button onClick={logout} style={estilos.botonSecundario}>Salir</button>
      </header>
      {error && <p style={estilos.error}>{error}</p>}
      {metricas && (
        <div style={estilos.tarjetas}>
          <div style={estilos.tarjeta}>
            <h3>pedidos_creados_total</h3>
            <p style={estilos.valor}>{metricas.creados}</p>
          </div>
          <div style={estilos.tarjeta}>
            <h3>pedidos_confirmados_total</h3>
            <p style={estilos.valor}>{metricas.confirmados}</p>
          </div>
          <div style={estilos.tarjeta}>
            <h3>Peticiones por segundo</h3>
            <p style={estilos.valor}>{metricas.peticiones.toFixed(2)}</p>
          </div>
        </div>
      )}
      <p style={estilos.enlaces}>
        <a href="http://localhost:9090" target="_blank" rel="noreferrer">Prometheus</a>
        {' - '}
        <a href="http://localhost:3000" target="_blank" rel="noreferrer">Grafana</a>
        {' - '}
        <a href="http://localhost:16686" target="_blank" rel="noreferrer">Jaeger</a>
        {' - '}
        <Link to="/cliente">Vista cliente</Link>
      </p>
    </div>
  );
}

const estilos = {
  pagina: { fontFamily: 'system-ui, sans-serif', padding: 16, maxWidth: 900, margin: '0 auto' },
  cabecera: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  botonSecundario: { padding: '6px 12px', background: '#eee', border: 'none', borderRadius: 6, cursor: 'pointer' },
  tarjetas: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginTop: 12 },
  tarjeta: { border: '1px solid #eee', borderRadius: 10, padding: 16, background: 'white', textAlign: 'center' },
  valor: { fontSize: 34, fontWeight: 800, color: '#ea580c', margin: 0 },
  error: { color: '#dc2626' },
  enlaces: { marginTop: 20, fontSize: 14 },
};
