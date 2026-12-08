import { Navigate, Outlet, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../../context/AuthContext';
import { inicioDoPerfil } from './inicioDoPerfil';

export function ProtectedRoute({ perfis }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return null;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  const perfil = String(user.perfil ?? '').toUpperCase();
  if (perfis && !perfis.includes(perfil)) {
    toast.error('Você não tem acesso a essa página.', { id: 'acesso-negado' });
    return <Navigate to={inicioDoPerfil(perfil)} replace />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (user) return <Navigate to={inicioDoPerfil(user.perfil)} replace />;

  return <Outlet />;
}
