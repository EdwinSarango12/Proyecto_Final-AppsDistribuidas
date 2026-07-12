import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Protege rutas: exige sesión y, opcionalmente, un rol concreto.
export default function ProtectedRoute({ children, rol }) {
  const { autenticado, usuario } = useAuth();
  const location = useLocation();

  if (!autenticado) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  if (rol && usuario.rol !== rol) {
    return <Navigate to="/" replace />;
  }
  return children;
}
