import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

/**
 * Componente para proteger rutas en React Router v6.
 * @param {Array<string>} allowedRoles - Lista opcional de roles permitidos (ej: ['admin', 'vendedor'])
 * @param {React.ReactNode} children - Componente hijo opcional si no se usa <Outlet />
 */
const ProtectedRoute = ({ allowedRoles, children }) => {
  // Obtenemos el usuario autenticado desde Redux
  const user = useSelector((state) => state.user?.usuario);
  const token = useSelector((state) => state.user?.token) || localStorage.getItem('token');

  // Si no hay usuario ni token, redirige al Login
  if (!user && !token) {
    return <Navigate to="/login" replace />;
  }

  // Si se especificaron roles permitidos y el usuario no cumple con el rol, redirige a la Home
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  // Si todo está bien, renderiza el contenido protegido
  return children ? children : <Outlet />;
};

export default ProtectedRoute;
