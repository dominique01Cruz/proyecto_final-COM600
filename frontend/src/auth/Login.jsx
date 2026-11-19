import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from './AuthContext';
import Navbar from '../components/Navbar';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('cliente@rapidfood.com');
  const [password, setPassword] = useState('RapidFood123!');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  if (user) {
    const destino =
      user.rol === 'admin' ? '/admin' : user.rol === 'restaurante' ? '/restaurante' : '/cliente';
    return <Navigate to={destino} replace />;
  }

  async function ejecutarLogin(correo, clave) {
    setError('');
    setCargando(true);
    try {
      const cliente = await login(correo, clave);
      const destino =
        cliente.rol === 'admin'
          ? '/admin'
          : cliente.rol === 'restaurante'
            ? '/restaurante'
            : '/cliente';
      navigate(destino);
    } catch {
      setError('Credenciales inválidas o servicio no disponible');
    } finally {
      setCargando(false);
    }
  }

  async function enviar(evento) {
    evento.preventDefault();
    await ejecutarLogin(email, password);
  }

  function llenarDemo(correo) {
    setEmail(correo);
    setPassword('RapidFood123!');
    ejecutarLogin(correo, 'RapidFood123!');
  }

  return (
    <>
      <Navbar />

      <div style={estilos.contenedor}>
        <div className="cog-card" style={estilos.tarjeta}>
          <div style={estilos.cabecera}>
            <span className="cog-mono-tag" style={{ marginBottom: '8px' }}>
              AUTENTICACIÓN ASIMÉTRICA · RS256
            </span>
            <h1 style={estilos.titulo}>Acceso a la Plataforma</h1>
            <p style={estilos.subtitulo}>Ingresa tus credenciales para obtener un token de sesión</p>
          </div>

          {error && (
            <div style={estilos.errorBox}>
              <span className="apple-pill-badge apple-pill-rose">ERROR</span>
              <span style={{ fontSize: '13px' }}>{error}</span>
            </div>
          )}

          <form onSubmit={enviar} style={estilos.formulario}>
            <div>
              <label style={estilos.etiqueta}>Correo electrónico institucional o de usuario</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="cog-input"
                placeholder="usuario@rapidfood.com"
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ ...estilos.etiqueta, marginBottom: 0 }}>Contraseña</label>
                <span style={{ fontSize: '11.5px', color: '#0071e3', fontWeight: 600 }}>
                  Clave demo: RapidFood123!
                </span>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="cog-input"
                placeholder="RapidFood123!"
              />
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="apple-btn-pill-primary"
              style={{ width: '100%', padding: '12px', marginTop: '6px' }}
            >
              {cargando ? 'Validando credenciales...' : 'Iniciar Sesión ›'}
            </button>
          </form>

          <div style={estilos.separador}>
            <span style={estilos.separadorTexto}>PRECONFIGURACIONES DE PRUEBA (DEMO)</span>
          </div>

          <div style={estilos.demoGrid}>
            <button
              type="button"
              onClick={() => llenarDemo('cliente@rapidfood.com')}
              style={estilos.demoBox}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="cog-mono-tag">ROL 01</span>
                <span className="cog-badge cog-badge-neutral">CLIENTE</span>
              </div>
              <strong style={estilos.demoEmail}>cliente@rapidfood.com</strong>
            </button>

            <button
              type="button"
              onClick={() => llenarDemo('restaurante@rapidfood.com')}
              style={estilos.demoBox}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="cog-mono-tag">ROL 02</span>
                <span className="cog-badge cog-badge-neutral">RESTAURANTE</span>
              </div>
              <strong style={estilos.demoEmail}>restaurante@rapidfood.com</strong>
            </button>

            <button
              type="button"
              onClick={() => llenarDemo('admin@rapidfood.com')}
              style={estilos.demoBox}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="cog-mono-tag">ROL 03</span>
                <span className="cog-badge cog-badge-neutral">ADMINISTRADOR</span>
              </div>
              <strong style={estilos.demoEmail}>admin@rapidfood.com</strong>
            </button>
          </div>

          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <Link to="/" style={{ fontSize: '13px', color: 'var(--cog-text-muted)', textDecoration: 'none' }}>
              ← Volver a la descripción del sistema
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

const estilos = {
  contenedor: {
    minHeight: 'calc(100vh - 65px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: 'var(--cog-bg)',
    padding: '32px 24px',
  },
  tarjeta: {
    width: '100%',
    maxWidth: '440px',
    padding: '36px 32px',
    borderRadius: 'var(--cog-radius-md)',
  },
  cabecera: {
    marginBottom: '24px',
  },
  titulo: {
    fontSize: '24px',
    fontWeight: '800',
    letterSpacing: '-0.02em',
    color: 'var(--cog-text-primary)',
    marginBottom: '4px',
  },
  subtitulo: {
    fontSize: '13.5px',
    color: 'var(--cog-text-muted)',
  },
  formulario: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  etiqueta: {
    display: 'block',
    fontSize: '12.5px',
    fontWeight: '600',
    color: 'var(--cog-text-secondary)',
    marginBottom: '6px',
  },
  errorBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    background: 'var(--cog-rose-subtle)',
    border: '1px solid rgba(225, 29, 72, 0.2)',
    padding: '10px 14px',
    borderRadius: 'var(--cog-radius-sm)',
    marginBottom: '16px',
    color: 'var(--cog-rose)',
  },
  separador: {
    position: 'relative',
    textAlign: 'center',
    margin: '28px 0 16px',
    borderTop: '1px solid var(--cog-border)',
  },
  separadorTexto: {
    position: 'relative',
    top: '-9px',
    background: '#ffffff',
    padding: '0 10px',
    fontSize: '11px',
    fontFamily: 'var(--cog-font-sans)',
    fontWeight: '600',
    color: 'var(--cog-text-muted)',
    letterSpacing: '0.02em',
  },
  demoGrid: {
    display: 'grid',
    gap: '8px',
  },
  demoBox: {
    background: 'var(--cog-surface-subtle)',
    border: '1px solid var(--cog-border)',
    borderRadius: 'var(--cog-radius-sm)',
    padding: '10px 14px',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'all 0.15s ease',
  },
  demoEmail: {
    display: 'block',
    fontSize: '13px',
    color: 'var(--cog-text-primary)',
    marginTop: '3px',
    fontFamily: 'var(--cog-font-sans)',
    fontWeight: '500',
  },
};
