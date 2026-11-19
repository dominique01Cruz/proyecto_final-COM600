import { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { getFoodImage } from '../utils/foodImages';

const API_URL = import.meta.env.VITE_API_URL || '/api';

function token() {
  return localStorage.getItem('token') || '';
}

export default function RestauranteMenu() {
  const [restaurantes, setRestaurantes] = useState([]);
  const [seleccionado, setSeleccionado] = useState(null);
  const [menu, setMenu] = useState([]);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [form, setForm] = useState({ nombre: '', precio: '', stock: '' });

  useEffect(() => {
    axios
      .get(`${API_URL}/restaurantes/v1/restaurantes?pagina=1&limite=50`, {
        headers: { Authorization: `Bearer ${token()}` },
      })
      .then((r) => setRestaurantes(r.data.resultados || []))
      .catch((e) => setError(`No se pudieron cargar restaurantes: ${e.message}`));
  }, []);

  function cargarMenu(id) {
    if (!id) {
      setSeleccionado(null);
      setMenu([]);
      return;
    }
    axios
      .get(`${API_URL}/restaurantes/v1/restaurantes/${id}/menu`, {
        headers: { Authorization: `Bearer ${token()}` },
      })
      .then((r) => {
        setSeleccionado(id);
        setMenu(r.data.menu || []);
      })
      .catch((e) => setError(`Error cargando menú: ${e.message}`));
  }

  async function agregarProducto(evento) {
    evento.preventDefault();
    setError('');
    setMensaje('');
    try {
      await axios.post(
        `${API_URL}/restaurantes/v1/restaurantes/${seleccionado}/menu`,
        {
          nombre: form.nombre,
          precio: Number(form.precio),
          stock: Number(form.stock) || 0,
        },
        { headers: { Authorization: `Bearer ${token()}` } }
      );
      setForm({ nombre: '', precio: '', stock: '' });
      setMensaje('Producto agregado correctamente al catálogo MongoDB');
      cargarMenu(seleccionado);
    } catch (e) {
      setError(`Error agregando producto: ${e.response?.data?.message || e.message}`);
    }
  }

  async function actualizarProducto(producto, cambios) {
    setError('');
    try {
      await axios.patch(
        `${API_URL}/restaurantes/v1/restaurantes/${seleccionado}/menu/${producto._id}`,
        cambios,
        { headers: { Authorization: `Bearer ${token()}` } }
      );
      cargarMenu(seleccionado);
    } catch (e) {
      setError(`Error actualizando producto: ${e.response?.data?.message || e.message}`);
    }
  }

  async function eliminarProducto(producto) {
    if (!window.confirm(`¿Confirmar eliminación de ${producto.nombre}?`)) return;
    setError('');
    try {
      await axios.delete(
        `${API_URL}/restaurantes/v1/restaurantes/${seleccionado}/menu/${producto._id}`,
        { headers: { Authorization: `Bearer ${token()}` } }
      );
      cargarMenu(seleccionado);
    } catch (e) {
      setError(`Error eliminando producto: ${e.response?.data?.message || e.message}`);
    }
  }

  return (
    <>
      <Navbar />

      <main className="cog-section">
        <div className="cog-section-header">
          <span className="cog-mono-tag">GESTIÓN DEL CATÁLOGO NoSQL · MONGODB</span>
          <h1 className="cog-section-title">Control de Menú e Inventario</h1>
          <p className="cog-section-subtitle">
            Administración de productos, precios y disponibilidad con persistencia atómica en MongoDB 7.
          </p>
        </div>

        {error && (
          <div style={estilos.errorBox}>
            <p>{error}</p>
          </div>
        )}

        {mensaje && (
          <div style={estilos.exitoBox}>
            <p>{mensaje}</p>
          </div>
        )}

        {/* Minimalist Selection Card */}
        <div className="cog-card" style={{ marginBottom: '24px' }}>
          <label style={estilos.etiqueta}>SELECCIONAR INSTANCIA DE RESTAURANTE</label>
          <select
            value={seleccionado || ''}
            onChange={(e) => cargarMenu(e.target.value)}
            className="cog-input"
            style={{ maxWidth: '440px', cursor: 'pointer' }}
          >
            <option value="">-- Seleccionar restaurante del catálogo --</option>
            {restaurantes.map((r) => (
              <option key={r._id} value={r._id}>
                {r.nombre} ({r.ciudad} - {r.cocina})
              </option>
            ))}
          </select>
        </div>

        {seleccionado && (
          <div style={estilos.layoutModular}>
            {/* Products Column */}
            <div style={{ flex: 2, minWidth: '320px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span className="cog-mono-tag">PRODUCTOS REGISTRADOS ({menu.length})</span>
              </div>

              <div style={estilos.gridProductos}>
                {menu.map((p, i) => (
                  <div key={p._id} className="cog-card" style={estilos.cardProducto}>
                    <img
                      src={getFoodImage(p.nombre)}
                      alt={p.nombre}
                      style={{ width: '100%', height: '130px', objectFit: 'cover', borderRadius: '12px', marginBottom: '12px', border: '1px solid rgba(0,0,0,0.06)' }}
                      loading="lazy"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80';
                      }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <span className="cog-mono-tag">ITEM 0{i + 1}</span>
                        <h4 style={estilos.nombreProd}>{p.nombre}</h4>
                        <span style={estilos.precioProd}>Bs {Number(p.precio).toFixed(2)}</span>
                      </div>
                      <span className={`cog-badge ${p.disponible ? 'cog-badge-emerald' : 'cog-badge-rose'}`}>
                        {p.disponible ? 'ACTIVO' : 'AGOTADO'}
                      </span>
                    </div>

                    <div style={estilos.stockInfo}>
                      Stock en inventario: <strong>{p.stock}</strong> unidades
                    </div>

                    <div style={estilos.divisor} />

                    <div style={estilos.accionesFila}>
                      <label style={estilos.toggleLabel}>
                        <input
                          type="checkbox"
                          checked={p.disponible}
                          onChange={(e) => actualizarProducto(p, { disponible: e.target.checked })}
                          style={{ accentColor: 'var(--cog-brand)', cursor: 'pointer' }}
                        />
                        <span>Disponible</span>
                      </label>

                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          className="cog-btn-secondary"
                          style={{ padding: '4px 10px', fontSize: '11.5px' }}
                          onClick={() => {
                            const nuevo = window.prompt('Actualizar precio (Bs):', p.precio);
                            if (nuevo) actualizarProducto(p, { precio: Number(nuevo) });
                          }}
                        >
                          Editar Precio
                        </button>
                        <button
                          className="cog-btn-secondary"
                          style={{ padding: '4px 8px', fontSize: '11.5px', color: 'var(--cog-rose)' }}
                          onClick={() => eliminarProducto(p)}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Add Product Form Column */}
            <div style={{ flex: 1, minWidth: '280px' }}>
              <div className="cog-card" style={{ position: 'sticky', top: '80px' }}>
                <span className="cog-mono-tag" style={{ marginBottom: '12px' }}>
                  OPERACIÓN REST POST /MENU
                </span>
                <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '16px' }}>
                  Añadir Nuevo Producto
                </h3>

                <form onSubmit={agregarProducto} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label style={estilos.etiqueta}>Nombre del producto</label>
                    <input
                      type="text"
                      value={form.nombre}
                      onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                      required
                      placeholder="Ej. Hamburguesa Cuádruple"
                      className="cog-input"
                    />
                  </div>

                  <div>
                    <label style={estilos.etiqueta}>Precio unitario (Bs)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={form.precio}
                      onChange={(e) => setForm({ ...form, precio: e.target.value })}
                      required
                      placeholder="0.00"
                      className="cog-input"
                    />
                  </div>

                  <div>
                    <label style={estilos.etiqueta}>Stock inicial</label>
                    <input
                      type="number"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                      required
                      placeholder="Cantidad disponible"
                      className="cog-input"
                    />
                  </div>

                  <button
                    type="submit"
                    className="apple-btn-pill-primary"
                    style={{ width: '100%', marginTop: '6px' }}
                  >
                    Guardar en MongoDB ›
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

const estilos = {
  etiqueta: {
    display: 'block',
    fontSize: '12px',
    fontWeight: '600',
    color: 'var(--cog-text-muted)',
    fontFamily: 'var(--cog-font-sans)',
    marginBottom: '6px',
    letterSpacing: '-0.01em',
  },
  layoutModular: {
    display: 'flex',
    gap: '24px',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
  },
  gridProductos: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '16px',
  },
  cardProducto: {
    padding: '20px',
  },
  nombreProd: {
    fontSize: '15px',
    fontWeight: '700',
    color: 'var(--cog-text-primary)',
    margin: '4px 0 2px',
  },
  precioProd: {
    fontSize: '13.5px',
    fontFamily: 'var(--cog-font-sans)',
    fontWeight: '700',
    color: 'var(--cog-text-primary)',
  },
  stockInfo: {
    fontSize: '12px',
    fontFamily: 'var(--cog-font-sans)',
    color: 'var(--cog-text-muted)',
    marginTop: '6px',
  },
  divisor: {
    height: '1px',
    background: 'var(--cog-border-subtle)',
    margin: '14px 0',
  },
  accionesFila: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12.5px',
    cursor: 'pointer',
    color: 'var(--cog-text-secondary)',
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
  exitoBox: {
    background: '#e8f2fe',
    color: '#0071e3',
    padding: '14px 18px',
    borderRadius: 'var(--cog-radius-md)',
    border: '1px solid rgba(0, 113, 227, 0.25)',
    marginBottom: '24px',
    fontSize: '14px',
  },
};
