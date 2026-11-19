import { useState } from 'react';
import { useQuery, useMutation, gql } from '@apollo/client';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getFoodImage, getRestaurantCover } from '../utils/foodImages';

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
        descripcion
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

const CIUDADES_RAPIDAS = ['Todas', 'La Paz', 'Cochabamba', 'Santa Cruz', 'Tarija', 'Sucre'];

export default function ClienteCatalogo() {
  const [ciudad, setCiudad] = useState('');
  const [cocina, setCocina] = useState('');
  const [carrito, setCarrito] = useState([]);
  const [mensaje, setMensaje] = useState(null);

  const { data, loading, error } = useQuery(RESTAURANTES, {
    variables: { pagina: 1, limite: 24, ciudad: ciudad || null, cocina: cocina || null },
  });

  const [crearPedido, { loading: creando }] = useMutation(CREAR_PEDIDO, {
    onCompleted: (res) => {
      setMensaje({
        tipo: 'exito',
        texto: `Evento publicado en RabbitMQ: Pedido #${res.crearPedido.id} registrado con estado [${res.crearPedido.estado}]`,
      });
      setCarrito([]);
    },
    onError: (err) => {
      setMensaje({ tipo: 'error', texto: `Error en la llamada transaccional: ${err.message}` });
    },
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

  function cambiarCantidad(index, delta) {
    setCarrito((actual) => {
      const nuevo = [...actual];
      const item = { ...nuevo[index] };
      item.cantidad += delta;
      if (item.cantidad <= 0) {
        nuevo.splice(index, 1);
        return nuevo;
      }
      nuevo[index] = item;
      return nuevo;
    });
  }

  const total = carrito.reduce((suma, l) => suma + l.cantidad * l.precioUnitario, 0);

  async function confirmarPedido() {
    if (carrito.length === 0) return;
    setMensaje(null);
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
    <>
      <Navbar />

      <main className="cog-section">
        {/* Section Header */}
        <div className="cog-section-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <span className="cog-mono-tag">01 · CATÁLOGO Y ENLACE GRAPHQL</span>
            {data && (
              <span className="cog-badge cog-badge-neutral">
                TOTAL: {data.restaurantes.total.toLocaleString()} RESTAURANTES
              </span>
            )}
          </div>
          <h1 className="cog-section-title">Exploración y Creación de Pedidos</h1>
          <p className="cog-section-subtitle">
            Consulta federada mediante el Gateway GraphQL BFF (Apollo Server 4). Selección de productos y despacho de transacciones hacia la saga distribuida en RabbitMQ.
          </p>
        </div>

        {/* Minimalist Technical Filter Console (Console de Control y Búsqueda) */}
        <div className="cog-filter-card">
          {/* Header Strip */}
          <div className="cog-filter-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="cog-status-dot" />
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#1d1d1f' }}>Filtros de Búsqueda</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {(ciudad || cocina) ? (
                <span className="apple-pill-badge apple-pill-neutral">
                  Filtros: {[ciudad && `Ciudad: ${ciudad}`, cocina && `Cocina: ${cocina}`].filter(Boolean).join(' · ')}
                </span>
              ) : (
                <span className="apple-pill-badge apple-pill-neutral">
                  Catálogo en Vivo
                </span>
              )}
            </div>
          </div>

          {/* Body: Inputs with Clear Buttons */}
          <div className="cog-filter-body">
            <div style={estilos.filtrosFila}>
              <div style={{ flex: 1, minWidth: '240px' }}>
                <label style={estilos.filtroEtiqueta}>Ciudad</label>
                <div className="cog-input-group">
                  <input
                    placeholder="Ej. Sucre, La Paz, Cochabamba, Tarija..."
                    value={ciudad}
                    onChange={(e) => setCiudad(e.target.value)}
                    className="cog-input"
                  />
                  {ciudad && (
                    <button
                      type="button"
                      onClick={() => setCiudad('')}
                      className="cog-input-clear"
                      title="Limpiar filtro de ciudad"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              <div style={{ flex: 1, minWidth: '240px' }}>
                <label style={estilos.filtroEtiqueta}>Tipo de Cocina</label>
                <div className="cog-input-group">
                  <input
                    placeholder="Ej. Pizza, Hamburguesas, Vegetariana, Parrillada..."
                    value={cocina}
                    onChange={(e) => setCocina(e.target.value)}
                    className="cog-input"
                  />
                  {cocina && (
                    <button
                      type="button"
                      onClick={() => setCocina('')}
                      className="cog-input-clear"
                      title="Limpiar filtro de cocina"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Footer Strip: Segmented Control and Reset Button */}
          <div className="cog-filter-footer">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#6e6e73' }}>Ciudades:</span>
              <div className="cog-segmented-control">
                {CIUDADES_RAPIDAS.map((c) => {
                  const activo = (c === 'Todas' && !ciudad) || ciudad.toLowerCase() === c.toLowerCase();
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCiudad(c === 'Todas' ? '' : c)}
                      className={`cog-segment-btn ${activo ? 'active' : ''}`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>

            {(ciudad || cocina) && (
              <button
                type="button"
                onClick={() => { setCiudad(''); setCocina(''); }}
                className="cog-btn-action"
                style={{ fontSize: '11.5px', padding: '6px 14px' }}
              >
                ✕ Restablecer Filtros
              </button>
            )}
          </div>
        </div>

        {/* Apple Minimalist Notification Banner (Sleek, No pale green) */}
        {mensaje && (
          <div className="apple-notification-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '280px' }}>
              <span className={`apple-pill-badge ${mensaje.tipo === 'exito' ? 'apple-pill-blue' : 'apple-pill-rose'}`}>
                {mensaje.tipo === 'exito' ? 'Enviado' : 'Error'}
              </span>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#1d1d1f' }}>
                  {mensaje.tipo === 'exito' ? 'Pedido Registrado con Éxito' : 'Fallo en la Transacción'}
                </div>
                <div style={{ fontSize: '12.5px', color: '#6e6e73', marginTop: '2px' }}>
                  {mensaje.texto}
                </div>
              </div>
            </div>

            {mensaje.tipo === 'exito' && (
              <Link to="/cliente/pedidos" className="apple-btn-pill-primary" style={{ padding: '8px 20px', fontSize: '13px' }}>
                Ver Seguimiento de Pedido ›
              </Link>
            )}
          </div>
        )}

        {/* Loading / Error States */}
        {loading && (
          <div style={estilos.estadoCarga}>
            <span className="cog-mono-tag">CONSULTANDO GRAPHQL GATEWAY...</span>
          </div>
        )}

        {error && (
          <div style={estilos.errorBox}>
            <p>Error en la comunicación con el Gateway: {error.message}</p>
          </div>
        )}

        {/* Apple Bento Food Catalog Showcase */}
        {data && (
          <div style={estilos.grillaRestaurantes}>
            {data.restaurantes.resultados.map((r, i) => (
              <div key={r.id} className="apple-food-card">
                <div>
                  {/* Restaurant Cover Food Photography */}
                  <img
                    src={getRestaurantCover(r.nombre, r.cocina)}
                    alt={r.nombre}
                    className="apple-food-cover"
                    loading="lazy"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80';
                    }}
                  />

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontFamily: 'var(--cog-font-sans)', fontSize: '11px', fontWeight: 800, color: '#18181b', letterSpacing: '0.04em' }}>
                        0{i + 1}
                      </span>
                      <span style={{ color: '#a1a1aa', fontSize: '11px' }}>/</span>
                      <span style={{ fontFamily: 'var(--cog-font-sans)', fontSize: '11px', fontWeight: 700, color: '#71717a', letterSpacing: '0.04em' }}>
                        {r.cocina.toUpperCase()}
                      </span>
                    </div>
                    <span className="cog-badge cog-badge-neutral">{r.ciudad.toUpperCase()}</span>
                  </div>

                  <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#1d1d1f', letterSpacing: '-0.025em', marginBottom: '3px' }}>
                    {r.nombre}
                  </h3>
                  <p style={{ fontSize: '12.5px', color: '#6e6e73', lineHeight: 1.4 }}>
                    {r.descripcion || `Especialidad: ${r.cocina} · Entrega directa`}
                  </p>
                </div>

                <div style={{ height: '1px', background: 'var(--cog-border-subtle)', margin: '16px 0' }} />

                {/* Dishes with High-Resolution Photos & Apple Pill Buttons */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {(r.menu || []).map((p) => {
                    const fotoPlato = getFoodImage(p.nombre, r.cocina);
                    return (
                      <div key={p.id || p.nombre} className="apple-dish-row">
                        <div style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 0, paddingRight: '8px' }}>
                          <img
                            src={fotoPlato}
                            alt={p.nombre}
                            className="apple-dish-thumb"
                            loading="lazy"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80';
                            }}
                          />
                          <div style={{ overflow: 'hidden' }}>
                            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#1d1d1f', letterSpacing: '-0.01em', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                              {p.nombre}
                              {!p.disponible && (
                                <span style={{ color: 'var(--cog-rose)', fontSize: '10px', fontFamily: 'var(--cog-font-sans)', marginLeft: '6px', fontWeight: 800 }}>
                                  [AGOTADO]
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: '12.5px', fontFamily: 'var(--cog-font-sans)', fontWeight: 700, color: '#1d1d1f', marginTop: '2px' }}>
                              Bs {Number(p.precio).toFixed(2)}
                            </div>
                          </div>
                        </div>

                        <button
                          disabled={!p.disponible}
                          onClick={() => agregarAlCarrito(r, p)}
                          className="apple-btn-add"
                        >
                          + Agregar
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Fixed Control Box (Carrito Transaccional) */}
        {carrito.length > 0 && (
          <div className="cog-card" style={estilos.panelCarrito}>
            <div style={estilos.carritoHeader}>
              <div>
                <span className="cog-mono-tag">ORDEN EN PROGRESO</span>
                <h3 style={{ fontSize: '16px', fontWeight: 700, marginTop: '2px' }}>
                  Resumen Transaccional
                </h3>
              </div>
              <button
                onClick={() => setCarrito([])}
                className="cog-btn-secondary"
                style={{ padding: '4px 10px', fontSize: '11px' }}
              >
                Limpiar
              </button>
            </div>

            <div style={estilos.carritoLista}>
              {carrito.map((item, idx) => (
                <div key={idx} style={estilos.carritoItemFila}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '13px', fontWeight: 600 }}>{item.producto}</div>
                    <div style={{ fontSize: '11.5px', color: 'var(--cog-text-muted)' }}>
                      Bs {item.precioUnitario.toFixed(2)} c/u · {item.restauranteNombre}
                    </div>
                  </div>

                  <div style={estilos.carritoContador}>
                    <button onClick={() => cambiarCantidad(idx, -1)} style={estilos.btnContador}>-</button>
                    <span style={{ fontSize: '12px', fontWeight: 700, minWidth: '16px', textAlign: 'center' }}>{item.cantidad}</span>
                    <button onClick={() => cambiarCantidad(idx, 1)} style={estilos.btnContador}>+</button>
                  </div>
                </div>
              ))}
            </div>

            <div style={estilos.carritoFooter}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '13px', color: 'var(--cog-text-muted)', fontWeight: 500 }}>Total Calculado:</span>
                <span style={{ fontSize: '18px', fontWeight: 800, fontFamily: 'var(--cog-font-sans)', color: '#1d1d1f' }}>
                  Bs {total.toFixed(2)}
                </span>
              </div>

              <button
                onClick={confirmarPedido}
                disabled={creando}
                className="apple-btn-pill-primary"
                style={{ width: '100%', padding: '12px', fontSize: '14px' }}
              >
                {creando ? 'Procesando en Saga RabbitMQ...' : 'Confirmar y Despachar Pedido ›'}
              </button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

const estilos = {
  filtrosFila: {
    display: 'flex',
    gap: '16px',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  filtroEtiqueta: {
    display: 'block',
    fontSize: '12px',
    fontWeight: '600',
    color: '#1d1d1f',
    marginBottom: '6px',
    fontFamily: 'var(--cog-font-sans)',
    letterSpacing: '-0.01em',
  },
  chipsFila: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginTop: '16px',
    flexWrap: 'wrap',
  },
  chipBtn: {
    border: '1px solid',
    borderRadius: '980px',
    padding: '4px 14px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: 'var(--cog-font-sans)',
    transition: 'all 0.15s ease',
  },
  grillaRestaurantes: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: '20px',
  },
  tarjetaModular: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    background: '#ffffff',
    border: '1px solid var(--cog-border)',
    borderRadius: '16px',
    padding: '24px',
  },
  nombreRestaurante: {
    fontSize: '18px',
    fontWeight: '700',
    color: 'var(--cog-text-primary)',
    letterSpacing: '-0.025em',
    marginBottom: '3px',
  },
  cocinaEtiqueta: {
    fontSize: '12px',
    fontFamily: 'var(--cog-font-sans)',
    color: 'var(--cog-text-muted)',
    letterSpacing: '0.01em',
  },
  divisor: {
    height: '1px',
    background: 'var(--cog-border-subtle)',
    margin: '16px 0',
  },
  listaProductos: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  productoFila: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 14px',
    background: '#ffffff',
    borderRadius: 'var(--cog-radius-sm)',
    border: '1px solid var(--cog-border)',
  },
  productoNombre: {
    fontSize: '13.5px',
    fontWeight: '600',
    letterSpacing: '-0.015em',
    color: 'var(--cog-text-primary)',
  },
  productoPrecio: {
    fontSize: '13px',
    fontFamily: 'var(--cog-font-sans)',
    fontWeight: '700',
    color: 'var(--cog-text-primary)',
    marginTop: '3px',
  },
  panelCarrito: {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    width: '360px',
    maxHeight: '80vh',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 1000,
    background: '#ffffff',
    boxShadow: '0 16px 36px rgba(0, 0, 0, 0.12)',
    border: '1px solid var(--cog-border-dark)',
    borderRadius: '10px',
    padding: '20px',
  },
  carritoHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: '12px',
    borderBottom: '1px solid var(--cog-border)',
  },
  carritoLista: {
    padding: '12px 0',
    overflowY: 'auto',
    maxHeight: '220px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  carritoItemFila: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  carritoContador: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    border: '1px solid var(--cog-border)',
    borderRadius: 'var(--cog-radius-sm)',
    padding: '2px 4px',
  },
  btnContador: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 700,
    padding: '0 4px',
    color: 'var(--cog-text-primary)',
  },
  carritoFooter: {
    borderTop: '1px solid var(--cog-border)',
    paddingTop: '12px',
  },
  alertaBox: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 18px',
    borderRadius: 'var(--cog-radius-md)',
    border: '1px solid',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '12px',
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
