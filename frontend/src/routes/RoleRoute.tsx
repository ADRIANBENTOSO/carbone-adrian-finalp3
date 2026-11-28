import { Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';
import { ForbiddenPage } from '../pages/ForbiddenPage';

/**
 * Protege rutas que requieren un ROL específico (se usa dentro de ProtectedRoute).
 * Si el usuario no tiene el rol, muestra la página 403.
 * El admin tiene todos los permisos de organizador (igual que requireRole en el backend).
 * Ojo: esto es solo para la interfaz; la seguridad REAL está en el backend (requireRole).
 */
export function RoleRoute({ roles }: { roles: UserRole[] }) {
  const { user } = useAuth();
  const allowed =
    !!user && (roles.includes(user.role) || (user.role === 'admin' && roles.includes('organizer')));
  if (!allowed) return <ForbiddenPage />;
  return <Outlet />;
}
