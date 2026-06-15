import { useEffect, useCallback } from 'react';
import { useUserStore } from '../stores/userStore';
import { useNavigate } from 'react-router-dom';

export function useAuth(requireAuth = false, redirectTo = '/login') {
  const navigate = useNavigate();
  const {
    currentUser,
    isLoggedIn,
    isLoading,
    error,
    login,
    register,
    logout,
    updateUser,
    clearError,
  } = useUserStore();

  // 页面挂载时自动恢复会话（已通过 zustand persist 实现）
  useEffect(() => {
    // 如果需要认证但未登录，跳转到登录页
    if (requireAuth && !isLoggedIn && !isLoading) {
      navigate(redirectTo);
    }
  }, [requireAuth, isLoggedIn, isLoading, navigate, redirectTo]);

  // 登录封装
  const handleLogin = useCallback(
    async (email: string, password: string) => {
      const success = await login(email, password);
      return success;
    },
    [login]
  );

  // 注册封装
  const handleRegister = useCallback(
    async (name: string, email: string, password: string, phone?: string) => {
      const success = await register(name, email, password, phone);
      return success;
    },
    [register]
  );

  // 登出封装
  const handleLogout = useCallback(() => {
    logout();
    navigate('/');
  }, [logout, navigate]);

  return {
    // 状态
    user: currentUser,
    isLoggedIn,
    isLoading,
    error,
    
    // 方法
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    updateUser,
    clearError,
  };
}

// 检查是否已登录的辅助函数
export function useCheckAuth() {
  const isLoggedIn = useUserStore(state => state.isLoggedIn);
  const currentUser = useUserStore(state => state.currentUser);
  
  return {
    isLoggedIn,
    user: currentUser,
  };
}

// 用于需要登录才能访问的页面
export function useRequireAuth(redirectTo = '/login') {
  return useAuth(true, redirectTo);
}
