import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useAppStore } from './stores/appStore';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// 路由懒加载 - 每个页面独立chunk
const HomePage = lazy(() => import('./pages/HomePage'));
const SeckillPage = lazy(() => import('./pages/SeckillPage'));
const ServicePage = lazy(() => import('./pages/ServicePage'));
const KnowledgePage = lazy(() => import('./pages/KnowledgePage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const OrderDetailPage = lazy(() => import('./pages/OrderDetailPage'));
const PointsPage = lazy(() => import('./pages/PointsPage'));
const RedeemPage = lazy(() => import('./pages/RedeemPage'));
const ReferralPage = lazy(() => import('./pages/ReferralPage'));
const ReturnPage = lazy(() => import('./pages/ReturnPage'));
const SupportPage = lazy(() => import('./pages/SupportPage'));

// 管理后台页面懒加载
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage'));
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage'));
const AdminServicesPage = lazy(() => import('./pages/admin/AdminServicesPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));
const AdminPointsPage = lazy(() => import('./pages/admin/AdminPointsPage'));
const AdminRedeemPage = lazy(() => import('./pages/admin/AdminRedeemPage'));
const AdminKnowledgePage = lazy(() => import('./pages/admin/AdminKnowledgePage'));
const AdminAuditPage = lazy(() => import('./pages/admin/AdminAuditPage'));
const AdminTicketsPage = lazy(() => import('./pages/admin/AdminTicketsPage'));
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));

import { AdminGuard } from './components/admin/AdminGuard';

// 加载中组件
function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 text-sm">加载中...</p>
      </div>
    </div>
  );
}

// 路由变化时更新当前Tab
function RouteTracker() {
  const location = useLocation();
  const { setCurrentTab } = useAppStore();

  useEffect(() => {
    // 只在前台路由更新Tab状态
    const path = location.pathname;
    if (path === '/') setCurrentTab('home');
    else if (path === '/seckill') setCurrentTab('seckill');
    else if (path === '/service') setCurrentTab('service');
    else if (path === '/profile') setCurrentTab('profile');
  }, [location.pathname, setCurrentTab]);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <RouteTracker />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* 前台路由 */}
          <Route path="/" element={<HomePage />} />
          <Route path="/seckill" element={<SeckillPage />} />
          <Route path="/service" element={<ServicePage />} />
          <Route path="/knowledge" element={<KnowledgePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders/:orderId" element={<OrderDetailPage />} />
          <Route path="/points" element={<PointsPage />} />
          <Route path="/redeem" element={<RedeemPage />} />
          <Route path="/referral" element={<ReferralPage />} />
          <Route path="/returns" element={<ReturnPage />} />
          <Route path="/returns/:orderId" element={<ReturnPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/support/:ticketId" element={<SupportPage />} />

          {/* 管理后台路由 */}
          <Route
            path="/admin"
            element={
              <AdminGuard>
                <AdminLoginPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <AdminGuard>
                <AdminLayout />
              </AdminGuard>
            }
          >
            <Route index element={<AdminDashboard />} />
          </Route>
          <Route
            path="/admin/products"
            element={
              <AdminGuard>
                <AdminLayout />
              </AdminGuard>
            }
          >
            <Route index element={<AdminProductsPage />} />
          </Route>
          <Route
            path="/admin/orders"
            element={
              <AdminGuard>
                <AdminLayout />
              </AdminGuard>
            }
          >
            <Route index element={<AdminOrdersPage />} />
          </Route>
          <Route
            path="/admin/services"
            element={
              <AdminGuard>
                <AdminLayout />
              </AdminGuard>
            }
          >
            <Route index element={<AdminServicesPage />} />
          </Route>
          <Route
            path="/admin/users"
            element={
              <AdminGuard>
                <AdminLayout />
              </AdminGuard>
            }
          >
            <Route index element={<AdminUsersPage />} />
          </Route>
          <Route
            path="/admin/knowledge"
            element={
              <AdminGuard>
                <AdminLayout />
              </AdminGuard>
            }
          >
            <Route index element={<AdminKnowledgePage />} />
          </Route>
          <Route
            path="/admin/points"
            element={
              <AdminGuard>
                <AdminLayout />
              </AdminGuard>
            }
          >
            <Route index element={<AdminPointsPage />} />
          </Route>
          <Route
            path="/admin/redeem"
            element={
              <AdminGuard>
                <AdminLayout />
              </AdminGuard>
            }
          >
            <Route index element={<AdminRedeemPage />} />
          </Route>
          <Route
            path="/admin/audit"
            element={
              <AdminGuard>
                <AdminLayout />
              </AdminGuard>
            }
          >
            <Route index element={<AdminAuditPage />} />
          </Route>
          <Route
            path="/admin/tickets"
            element={
              <AdminGuard>
                <AdminLayout />
              </AdminGuard>
            }
          >
            <Route index element={<AdminTicketsPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
