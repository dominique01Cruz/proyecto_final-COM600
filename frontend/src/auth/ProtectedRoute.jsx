import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

export default function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (roles && !roles.includes(user.rol)) {
    return (
      <div style={{ padding: 40, fontFamily: 'system-ui' }}>
        <h2>403 - Acceso denegado</h2>
        <p>Tu rol ({user.rol}) no tiene permisos para esta vista.</p>
      </div>
    );
  }
  return children;
}
