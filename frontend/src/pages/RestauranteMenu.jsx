import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || '/api';

function token() {
  return localStorage.getItem('token') || '';
}

export default function RestauranteMenu() {
  const { user, logout } = useAuth();
  const [restaurantes, setRestaurantes] = useState([]);
  const [seleccionado, setSeleccionado] = useState(null);
  const [menu, setMenu] = useState([]);
  const [error, setError] = useState('');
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
    axios
      .get(`${API_URL}/restaurantes/v1/restaurantes/${id}/menu`, {
        headers: { Authorization: `Bearer ${token()}` },
      })
      .then((r) => {
        setSeleccionado(id);
        setMenu(r.data.menu || []);
      })
      .catch((e) => setError(`Error cargando menu: ${e.message}`));
  }

  async function agregarProducto(evento) {
    evento.preventDefault();
    setError('');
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
    <div style={estilos.pagina}>
      <header style={estilos.cabecera}>
        <h2>Gestion de menu - {user.nombre}</h2>
        <nav style={estilos.nav}>
          <Link to="/restaurante/pedidos" style={estilos.enlace}>Pedidos entrantes</Link>
          <button onClick={logout} style={estilos.botonSecundario}>Salir</button>
        </nav>
      </header>
      <label style={estilos.etiqueta}>Selecciona tu restaurante</label>
      <select
        value={seleccionado || ''}
        onChange={(e) => cargarMenu(e.target.value)}
        style={estilos.select}
      >
        <option value="">-- elegir --</option>
        {restaurantes.map((r) => (
          <option key={r._id} value={r._id}>
            {r.nombre} ({r.ciudad})
          </option>
        ))}
      </select>
      {error && <p style={estilos.error}>{error}</p>}
      {seleccionado && (
        <>
          <h3>Productos del menu</h3>
          <table style={estilos.tabla}>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Disponible</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {menu.map((p) => (
                <tr key={p._id}>
                  <td>{p.nombre}</td>
                  <td>Bs {p.precio}</td>
                  <td>{p.stock}</td>
                  <td>
                    <input
                      type="checkbox"
                      checked={p.disponible}
                      onChange={(e) => actualizarProducto(p, { disponible: e.target.checked })}
                    />
                  </td>
                  <td>
                    <button
                      style={estilos.botonChico}
                      onClick={() => {
                        const nuevo = window.prompt('Nuevo precio:', p.precio);
                        if (nuevo) actualizarProducto(p, { precio: Number(nuevo) });
                      }}
                    >
                      Editar precio
                    </button>
                    <button
                      style={{ ...estilos.botonChico, background: '#dc2626' }}
                      onClick={() => eliminarProducto(p)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3>Agregar producto</h3>
          <form onSubmit={agregarProducto} style={estilos.form}>
            <input
              placeholder="Nombre"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              required
              style={estilos.entrada}
            />
            <input
              placeholder="Precio"
              type="number"
              step="0.5"
              min="0"
              value={form.precio}
              onChange={(e) => setForm({ ...form, precio: e.target.value })}
              required
              style={estilos.entrada}
            />
            <input
              placeholder="Stock"
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              style={estilos.entrada}
            />
            <button type="submit" style={estilos.botonPrimario}>Agregar</button>
          </form>
        </>
      )}
    </div>
  );
}

const estilos = {
  pagina: { fontFamily: 'system-ui, sans-serif', padding: 16, maxWidth: 900, margin: '0 auto' },
  cabecera: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  nav: { display: 'flex', gap: 12, alignItems: 'center' },
  enlace: { color: '#ea580c', textDecoration: 'none', fontWeight: 600 },
  botonSecundario: { padding: '6px 12px', background: '#eee', border: 'none', borderRadius: 6, cursor: 'pointer' },
  etiqueta: { display: 'block', margin: '12px 0 4px', fontWeight: 600, fontSize: 14 },
  select: { padding: 8, borderRadius: 6, border: '1px solid #ccc', minWidth: 300 },
  tabla: { width: '100%', borderCollapse: 'collapse', margin: '12px 0' },
  form: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  entrada: { padding: 8, borderRadius: 6, border: '1px solid #ccc' },
  botonPrimario: { padding: '8px 16px', background: '#ea580c', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer' },
  botonChico: { padding: '4px 8px', background: '#2563eb', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer', marginRight: 4 },
  error: { color: '#dc2626' },
};
