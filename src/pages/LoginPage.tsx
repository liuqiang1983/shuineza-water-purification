import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, Phone, Eye, EyeOff, Droplets } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

type FormMode = 'login' | 'register';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { isLoggedIn, isLoading, error, login, register, clearError } = useAuth();
  
  const [mode, setMode] = useState<FormMode>('login');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // 已登录则跳转首页
  useEffect(() => {
    if (isLoggedIn) {
      navigate('/');
    }
  }, [isLoggedIn, navigate]);

  // 清除错误
  useEffect(() => {
    return () => clearError();
  }, [clearError]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setFormError(null);
  };

  const validateForm = (): boolean => {
    if (!formData.email.trim()) {
      setFormError('请输入邮箱');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setFormError('请输入有效的邮箱地址');
      return false;
    }
    if (!formData.password) {
      setFormError('请输入密码');
      return false;
    }
    if (formData.password.length < 6) {
      setFormError('密码至少6位');
      return false;
    }

    if (mode === 'register') {
      if (!formData.name.trim()) {
        setFormError('请输入用户名');
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        setFormError('两次密码不一致');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    let success = false;
    if (mode === 'login') {
      success = await login(formData.email, formData.password);
    } else {
      success = await register(formData.name, formData.email, formData.password, formData.phone);
    }

    if (success) {
      navigate('/');
    }
  };

  const switchMode = () => {
    setMode(prev => prev === 'login' ? 'register' : 'login');
    setFormError(null);
    clearError();
  };

  // 测试账号快速填充
  const fillTestAccount = () => {
    setFormData({
      name: '',
      email: 'test@qq.com',
      password: '123456',
      confirmPassword: '',
      phone: '',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-white flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-sky-500 to-blue-500 pt-16 pb-12 px-6">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg">
            <Droplets className="w-7 h-7 text-sky-500" />
          </div>
          <h1 className="text-2xl font-bold text-white">水哪吒净水</h1>
        </div>
        <p className="text-center text-sky-100">喝好水，找水哪吒</p>
      </div>

      {/* Form */}
      <div className="flex-1 px-6 -mt-6">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          {/* Tabs */}
          <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setMode('login')}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
                mode === 'login' 
                  ? 'bg-white text-sky-600 shadow-sm' 
                  : 'text-gray-500'
              }`}
            >
              登录
            </button>
            <button
              onClick={() => setMode('register')}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
                mode === 'register' 
                  ? 'bg-white text-sky-600 shadow-sm' 
                  : 'text-gray-500'
              }`}
            >
              注册
            </button>
          </div>

          {/* Form Fields */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  用户名
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="请输入用户名"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none min-h-[44px]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                邮箱
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="请输入邮箱"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none min-h-[44px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                密码
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="请输入密码"
                  className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none min-h-[44px]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    确认密码
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="password"
                      name="confirmPassword"
                      autoComplete="new-password"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      placeholder="请再次输入密码"
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none min-h-[44px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    手机号（选填）
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="tel"
                      name="phone"
                      autoComplete="tel"
                      inputMode="tel"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="请输入手机号"
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none min-h-[44px]"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Error Message */}
            {(formError || error) && (
              <div className="bg-red-50 text-red-500 text-sm px-3 py-2 rounded-lg">
                {formError || error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 rounded-lg text-white font-medium transition-colors ${
                isLoading
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-sky-500 hover:bg-sky-600 active:bg-sky-700'
              }`}
            >
              {isLoading 
                ? '处理中...' 
                : mode === 'login' 
                  ? '登录' 
                  : '注册'}
            </button>
          </form>

          {/* Test Account Hint */}
          {mode === 'login' && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={fillTestAccount}
                className="text-sm text-sky-500 hover:text-sky-600"
              >
                使用测试账号登录 (test@qq.com / 123456)
              </button>
            </div>
          )}

          {/* Switch Mode */}
          <div className="mt-6 text-center text-sm text-gray-500">
            {mode === 'login' ? (
              <>
                还没有账号？
                <button onClick={switchMode} className="text-sky-500 hover:text-sky-600 ml-1">
                  立即注册
                </button>
              </>
            ) : (
              <>
                已有账号？
                <button onClick={switchMode} className="text-sky-500 hover:text-sky-600 ml-1">
                  立即登录
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-6 text-center text-xs text-gray-400">
        <p>登录即表示同意《用户协议》和《隐私政策》</p>
      </div>
    </div>
  );
};

export default LoginPage;
