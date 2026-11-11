import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  if (user) {
    const destino =
      user.rol === 'admin' ? '/admin' : user.rol === 'restaurante' ? '/restaurante' : '/cliente';
    return <Navigate to={destino} replace />;
  }

  async function enviar(evento) {
    evento.preventDefault();
    setError('');
    setCargando(true);
    try {
      const cliente = await login(email, password);
      const destino =
        cliente.rol === 'admin'
          ? '/admin'
          : cliente.rol === 'restaurante'
            ? '/restaurante'
            : '/cliente';
      navigate(destino);
    } catch {
      setError('Credenciales invalidas o servicio no disponible');
    } finally {
      setCargando(false);
    }
  }

  return (
    <div style={estilos.contenedor}>
      <form onSubmit={enviar} style={estilos.tarjeta}>
        <h1>RapidFood</h1>
        <p style={estilos.subtitulo}>Pedidos de comida rapida</p>
        <label style={estilos.etiqueta}>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={estilos.entrada}
          placeholder="cliente@rapidfood.com"
        />
        <label style={estilos.etiqueta}>Contrasena</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={estilos.entrada}
          placeholder="********"
        />
        {error && <p style={estilos.error}>{error}</p>}
        <button type="submit" disabled={cargando} style={estilos.boton}>
          {cargando ? 'Ingresando...' : 'Ingresar'}
        </button>
        <p style={estilos.ayuda}>
          Demo: cliente@rapidfood.com / restaurante@rapidfood.com / admin@rapidfood.com
          (clave: RapidFood123!)
        </p>
      </form>
    </div>
  );
}

const estilos = {
  contenedor: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    background: '#f97316',
    fontFamily: 'system-ui, sans-serif',
  },
  tarjeta: {
    background: 'white',
    padding: '32px',
    borderRadius: '12px',
    width: '360px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
  },
  subtitulo: { color: '#666', marginTop: 0 },
  etiqueta: { display: 'block', margin: '12px 0 4px', fontWeight: 600, fontSize: 14 },
  entrada: {
    width: '100%',
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #ccc',
    boxSizing: 'border-box',
  },
  boton: {
    width: '100%',
    marginTop: '16px',
    padding: '12px',
    background: '#ea580c',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: 16,
    cursor: 'pointer',
  },
  error: { color: '#dc2626', fontSize: 14 },
  ayuda: { color: '#999', fontSize: 12, textAlign: 'center' },
};
