import { useQuery, gql } from '@apollo/client';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import Navbar from '../components/Navbar';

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
  const { user } = useAuth();
  const { data, loading, error } = useQuery(PEDIDOS_CLIENTE, {
    variables: { clienteId: String(user.id) },
    pollInterval: 5000,
    fetchPolicy: 'network-only',
  });

  function getBadgeClass(estado) {
    switch (estado) {
      case 'CONFIRMADO':
      case 'ENTREGADO':
        return 'apple-pill-blue';
      case 'EN_PREPARACION':
      case 'PENDIENTE':
        return 'apple-pill-neutral';
      case 'CANCELADO':
        return 'apple-pill-rose';
      default:
        return 'apple-pill-neutral';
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <span className="apple-pill-badge apple-pill-neutral">Monitoreo de Sagas</span>
            <span style={{ fontSize: '12px', color: '#86868b' }}>Actualización en vivo cada 5s</span>
          </div>
          <h1 className="cog-section-title">Seguimiento de Órdenes</h1>
          <p className="cog-section-subtitle">
            Monitoreo en tiempo real del ciclo de vida distribuido mediante la saga coreográfica en RabbitMQ y PostgreSQL.
          </p>
        </div>

        {loading && (
          <div style={estilos.estadoCarga}>
            <span style={{ fontSize: '13px', color: '#86868b' }}>Sincronizando estados con ms-pedidos...</span>
          </div>
        )}

        {error && (
          <div style={estilos.errorBox}>
            <p>Error en la sincronización de órdenes: {error.message}</p>
          </div>
        )}

        {data && data.pedidosCliente.length === 0 && (
          <div className="cog-card" style={estilos.vacioCard}>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#86868b', marginBottom: '12px' }}>SIN ÓRDENES ACTIVAS</div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px', color: '#1d1d1f' }}>
              No tienes órdenes registradas
            </h3>
            <p style={{ color: 'var(--cog-text-muted)', marginBottom: '20px', fontSize: '14px' }}>
              Las órdenes creadas a través del catálogo aparecerán aquí con su estado y seguimiento en tiempo real.
            </p>
            <Link to="/cliente" className="apple-btn-pill-primary">
              Explorar Catálogo ›
            </Link>
          </div>
        )}

        {data && data.pedidosCliente.length > 0 && (
          <div style={estilos.listaOrdenes}>
            {data.pedidosCliente.map((p) => {
              const itemsList = parseItems(p.items);
              const fecha = p.createdAt ? new Date(p.createdAt).toLocaleString('es-BO') : 'En curso';
              const idFormateado = String(p.id).padStart(4, '0');
              const restIdCorto = p.restauranteId ? (p.restauranteId.length > 10 ? p.restauranteId.slice(-8).toUpperCase() : p.restauranteId) : 'N/A';

              // Determine Saga Lifecycle Stage
              const esCancelado = p.estado === 'CANCELADO';
              const paso1 = true;
              const paso2 = ['CONFIRMADO', 'EN_PREPARACION', 'ENTREGADO'].includes(p.estado);
              const paso3 = ['EN_PREPARACION', 'ENTREGADO'].includes(p.estado);
              const paso4 = p.estado === 'ENTREGADO';

              return (
                <div key={p.id} className="cog-tx-card">
                  {/* Top Header Strip */}
                  <div className="cog-tx-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <span className="cog-tx-id">Pedido #{idFormateado}</span>
                      <span className={`apple-pill-badge ${getBadgeClass(p.estado)}`}>
                        {p.estado}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '12px', color: '#86868b' }}>
                        {fecha}
                      </span>
                      <span className="apple-pill-badge apple-pill-neutral" style={{ fontSize: '10.5px' }}>
                        Restaurante: #{restIdCorto}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="cog-tx-body">
                    {/* Metrics & Context Row */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                      <div>
                        <div style={{ fontSize: '11px', fontWeight: 600, color: '#86868b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          Saga Transaccional · RabbitMQ
                        </div>
                        <h4 style={{ fontSize: '16px', fontWeight: 700, color: '#1d1d1f', marginTop: '2px', letterSpacing: '-0.02em' }}>
                          Transacción Registrada en PostgreSQL
                        </h4>
                        <span style={{ fontSize: '12px', color: '#86868b' }}>
                          ID Restaurante: {p.restauranteId}
                        </span>
                      </div>

                      <div className="cog-tx-metric-box">
                        <div className="cog-tx-metric-label">Total Liquidado</div>
                        <div className="cog-tx-metric-value">Bs {Number(p.total).toFixed(2)}</div>
                      </div>
                    </div>

                    {/* Visual Saga Execution Tracker (Apple Minimalist Lifecycle) */}
                    <div className="cog-saga-tracker">
                      <div className={`cog-saga-step ${paso1 ? 'done' : 'pending'}`}>
                        <span>1. Pedido Creado</span>
                        {paso1 && <span style={{ color: '#0071e3', fontWeight: 700 }}>✓</span>}
                      </div>

                      <div className="cog-saga-divider" />

                      <div className={`cog-saga-step ${esCancelado ? 'pending' : paso2 ? 'done' : 'active'}`}>
                        <span>2. Pago Validado</span>
                        {paso2 && <span style={{ color: '#0071e3', fontWeight: 700 }}>✓</span>}
                      </div>

                      <div className="cog-saga-divider" />

                      <div className={`cog-saga-step ${esCancelado ? 'pending' : paso3 ? 'done' : p.estado === 'EN_PREPARACION' ? 'active' : 'pending'}`}>
                        <span>3. En Cocina</span>
                        {paso3 && <span style={{ color: '#0071e3', fontWeight: 700 }}>✓</span>}
                      </div>

                      <div className="cog-saga-divider" />

                      <div className={`cog-saga-step ${paso4 ? 'done' : 'pending'}`}>
                        <span>4. Entregado</span>
                        {paso4 && <span style={{ color: '#0071e3', fontWeight: 700 }}>✓</span>}
                      </div>

                      {esCancelado && (
                        <>
                          <div className="cog-saga-divider" />
                          <div className="cog-saga-step" style={{ color: 'var(--cog-rose)', fontWeight: 700 }}>
                            Compensación Ejecutada: Cancelado
                          </div>
                        </>
                      )}
                    </div>

                    {/* Items Section */}
                    <div style={{ marginTop: '18px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: '#1d1d1f' }}>
                          Items del Pedido ({itemsList.length})
                        </span>
                        <span style={{ fontSize: '11.5px', color: '#86868b' }}>
                          Precios en Bolivianos
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {itemsList.map((it, i) => {
                          const unitPrice = it.precioUnitario || (itemsList.length === 1 ? p.total / it.cantidad : 0);
                          const subtotal = it.cantidad * unitPrice;
                          return (
                            <div key={i} className="cog-tx-item">
                              <div style={{ display: 'flex', alignItems: 'center' }}>
                                <span className="cog-qty-badge">{it.cantidad}x</span>
                                <div>
                                  <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#1d1d1f' }}>
                                    {it.producto}
                                  </span>
                                  {unitPrice > 0 && (
                                    <span style={{ fontSize: '12px', color: '#86868b', marginLeft: '8px' }}>
                                      Bs {Number(unitPrice).toFixed(2)} c/u
                                    </span>
                                  )}
                                </div>
                              </div>

                              <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#1d1d1f' }}>
                                Bs {Number(subtotal).toFixed(2)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}

const estilos = {
  listaOrdenes: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    maxWidth: '840px',
  },
  ordenCard: {
    padding: '24px',
  },
  ordenHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: '12px',
  },
  ordenFecha: {
    display: 'block',
    fontSize: '12.5px',
    color: 'var(--cog-text-muted)',
    marginTop: '4px',
  },
  ordenTotal: {
    fontSize: '20px',
    fontWeight: '800',
    color: 'var(--cog-text-primary)',
    marginTop: '2px',
  },
  divisor: {
    height: '1px',
    background: 'var(--cog-border)',
    margin: '18px 0',
  },
  itemsTabla: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  itemFila: {
    display: 'flex',
    alignItems: 'center',
    padding: '9px 14px',
    background: '#ffffff',
    borderRadius: 'var(--cog-radius-sm)',
    border: '1px solid var(--cog-border)',
    fontSize: '13.5px',
  },
  itemQty: {
    fontWeight: 700,
    color: 'var(--cog-text-primary)',
    width: '36px',
  },
  itemNombre: {
    flex: 1,
    color: 'var(--cog-text-primary)',
    fontWeight: 600,
  },
  itemSubtotal: {
    fontWeight: 700,
    color: 'var(--cog-text-primary)',
  },
  vacioCard: {
    textAlign: 'center',
    padding: '56px 24px',
    maxWidth: '540px',
    margin: '32px auto',
  },
  estadoCarga: {
    textAlign: 'center',
    padding: '48px 0',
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
