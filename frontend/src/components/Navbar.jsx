import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const esAdmin = user?.rol === 'admin';
  const esRestaurante = user?.rol === 'restaurante';
  const esCliente = user?.rol === 'cliente';

  return (
    <header className="cog-navbar">
      <div className="cog-nav-container">
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <Link to="/" className="cog-brand-group">
            <span className="cog-brand-logo">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--cog-brand)' }}>
                <rect width="18" height="18" x="3" y="3" rx="2"/>
                <path d="M7 7h10"/>
                <path d="M7 12h10"/>
                <path d="M7 17h6"/>
              </svg>
              RapidFood
            </span>
          </Link>

          <span className="cog-mono-tag" style={{ borderLeft: '1px solid var(--cog-border)', paddingLeft: '16px' }}>
            <span className="cog-status-dot" />
            OPERACIONAL
          </span>
        </div>

        <nav className="cog-nav-menu">
          <Link
            to="/"
            className={`cog-nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            Inicio
          </Link>

          {user && (esCliente || esAdmin) && (
            <>
              <Link
                to="/cliente"
                className={`cog-nav-link ${location.pathname === '/cliente' ? 'active' : ''}`}
              >
                Catálogo
              </Link>
              <Link
                to="/cliente/pedidos"
                className={`cog-nav-link ${location.pathname === '/cliente/pedidos' ? 'active' : ''}`}
              >
                Mis Pedidos
              </Link>
            </>
          )}

          {user && (esRestaurante || esAdmin) && (
            <>
              <Link
                to="/restaurante"
                className={`cog-nav-link ${location.pathname === '/restaurante' ? 'active' : ''}`}
              >
                Menú
              </Link>
              <Link
                to="/restaurante/pedidos"
                className={`cog-nav-link ${location.pathname === '/restaurante/pedidos' ? 'active' : ''}`}
              >
                Pedidos Entrantes
              </Link>
            </>
          )}

          {user && esAdmin && (
            <Link
              to="/admin"
              className={`cog-nav-link ${location.pathname === '/admin' ? 'active' : ''}`}
            >
              Telemetría
            </Link>
          )}

          <div style={{ width: '1px', height: '16px', background: 'var(--cog-border)', margin: '0 6px' }} />

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="cog-badge cog-badge-neutral">
                {user.rol.toUpperCase()}
              </span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--cog-text-primary)' }}>
                {user.nombre}
              </span>
              <button
                onClick={logout}
                className="cog-btn-secondary"
                style={{ padding: '6px 12px', fontSize: '12px' }}
              >
                Salir
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="cog-btn-primary"
              style={{ padding: '7px 16px', fontSize: '13px' }}
            >
              Iniciar Sesión
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
