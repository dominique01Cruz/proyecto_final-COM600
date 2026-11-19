import { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const API_URL = import.meta.env.VITE_API_URL || '/api';

function token() {
  return localStorage.getItem('token') || '';
}

export default function RestaurantePedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [error, setError] = useState('');
  const [actualizando, setActualizando] = useState(null);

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
    setActualizando(id);
    try {
      await axios.patch(
        `${API_URL}/pedidos/v1/pedidos/${id}/estado`,
        { estado },
        { headers: { Authorization: `Bearer ${token()}` } }
      );
      cargar();
    } catch (e) {
      setError(`Error cambiando estado: ${e.response?.data?.error || e.message}`);
    } finally {
      setActualizando(null);
    }
  }

  function parseItems(items) {
    if (typeof items === 'string') {
      try {
        return JSON.parse(items);
      } catch {
        return [];
      }
    }
    return items || [];
  }

  return (
    <>
      <Navbar />

      <main className="cog-section">
        <div className="cog-section-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <span className="cog-mono-tag">03 · DESPACHO Y CONTROL EN TIEMPO REAL</span>
              <h1 className="cog-section-title">Cola de Pedidos Entrantes</h1>
              <p className="cog-section-subtitle">
                Atención y transición de estado de órdenes validadas con cobro confirmado por la saga.
              </p>
            </div>
            <span className="cog-badge cog-badge-neutral">
              POLLING: 5000 MS
            </span>
          </div>
        </div>

        {error && (
          <div style={estilos.errorBox}>
            <p>{error}</p>
          </div>
        )}

        {pedidos.length === 0 && (
          <div className="cog-card" style={estilos.vacioCard}>
            <div className="cog-mono-tag" style={{ marginBottom: '12px' }}>ESTADO DE COLA: EN ESPERA</div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px' }}>
              No existen pedidos pendientes en cocina
            </h3>
            <p style={{ color: 'var(--cog-text-muted)', fontSize: '13.5px' }}>
              Los nuevos pedidos aprobados por el microservicio de pagos se mostrarán en esta cola de manera reactiva.
            </p>
          </div>
        )}

        <div style={estilos.gridPedidos}>
          {pedidos.map((p) => {
            const itemsList = parseItems(p.items);
            const enCocina = p.estado === 'EN_PREPARACION';

            return (
              <div key={p.id} className="cog-card" style={estilos.tarjetaPedido}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="cog-mono-tag">ORDEN #{p.id}</span>
                    <span className={`cog-badge ${enCocina ? 'cog-badge-amber' : 'cog-badge-emerald'}`}>
                      ● {p.estado}
                    </span>
                  </div>

                  <span style={estilos.clienteSub}>Cliente ID: {p.clienteId} · Total: Bs {Number(p.total).toFixed(2)}</span>
                </div>

                <div style={estilos.divisor} />

                <div style={estilos.itemsLista}>
                  {itemsList.map((it, idx) => (
                    <div key={idx} className="cog-tx-item">
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <span className="cog-qty-badge">{it.cantidad}x</span>
                        <span style={estilos.productoNombre}>{it.producto}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={estilos.divisor} />

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  {p.estado === 'CONFIRMADO' && (
                    <button
                      className="apple-btn-pill-primary"
                      disabled={actualizando === p.id}
                      onClick={() => cambiarEstado(p.id, 'EN_PREPARACION')}
                      style={{ width: '100%', fontSize: '13.5px', padding: '10px' }}
                    >
                      {actualizando === p.id ? 'Actualizando estado...' : 'Iniciar Preparación ›'}
                    </button>
                  )}

                  {p.estado === 'EN_PREPARACION' && (
                    <button
                      className="apple-btn-pill-primary"
                      disabled={actualizando === p.id}
                      onClick={() => cambiarEstado(p.id, 'ENTREGADO')}
                      style={{ width: '100%', fontSize: '13.5px', padding: '10px' }}
                    >
                      {actualizando === p.id ? 'Finalizando...' : '✓ Confirmar Entrega'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}

const estilos = {
  gridPedidos: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: '20px',
  },
  tarjetaPedido: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: '24px',
  },
  clienteSub: {
    fontSize: '12.5px',
    color: 'var(--cog-text-muted)',
    display: 'block',
    marginTop: '4px',
    fontFamily: 'var(--cog-font-sans)',
  },
  divisor: {
    height: '1px',
    background: 'var(--cog-border)',
    margin: '16px 0',
  },
  itemsLista: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  itemFila: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 12px',
    background: '#ffffff',
    borderRadius: 'var(--cog-radius-sm)',
    border: '1px solid var(--cog-border)',
  },
  cantidadPill: {
    fontFamily: 'var(--cog-font-sans)',
    fontSize: '12px',
    fontWeight: 700,
    color: 'var(--cog-text-primary)',
  },
  productoNombre: {
    fontSize: '13.5px',
    fontWeight: 600,
    color: 'var(--cog-text-primary)',
  },
  vacioCard: {
    textAlign: 'center',
    padding: '60px 24px',
    maxWidth: '540px',
    margin: '32px auto',
  },
  errorBox: {
    background: 'var(--cog-rose-subtle)',
    color: 'var(--cog-rose)',
    padding: '14px 18px',
    borderRadius: 'var(--cog-radius-md)',
    border: '1px solid rgba(225, 29, 72, 0.2)',
    marginBottom: '24px',
    fontSize: '14px',
  },
};
