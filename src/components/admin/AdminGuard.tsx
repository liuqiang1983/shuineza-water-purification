import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';

interface AdminGuardProps {
  children: React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();

  // 如果访问的是登录页且已登录，重定向到仪表盘
  if (location.pathname === '/admin' && isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  // 如果访问的不是登录页且未登录，重定向到登录页
  if (location.pathname !== '/admin' && !isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
}
