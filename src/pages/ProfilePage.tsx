import { Link, useNavigate } from 'react-router-dom';
import { User, Settings, Calendar, Bell, ChevronRight, Package, RefreshCw, LogOut, ShoppingBag, Gift, Users, MessageCircle } from 'lucide-react';
import { Layout } from '../components/Layout';
import { DeviceCard } from '../components/DeviceCard';
import { useUserServiceStore } from '../stores/userServiceStore';
import { useUserStore } from '../stores/userStore';
import { useOrderStore } from '../stores/orderStore';
import { usePointsStore } from '../stores/pointsStore';

function ProfilePage() {
  const navigate = useNavigate();
  const { currentUser, isLoggedIn, logout } = useUserStore();
  const { devices, bookings, subscriptions } = useUserServiceStore();
  const getUserOrders = useOrderStore(state => state.getUserOrders);
  const { points } = usePointsStore();

  // 未登录状态
  if (!isLoggedIn || !currentUser) {
    return (
      <Layout title="我的">
        <div className="flex flex-col items-center justify-center py-20 px-4">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <User className="w-10 h-10 text-gray-300" />
          </div>
          <p className="text-gray-500 mb-4">登录后查看个人信息</p>
          <Link
            to="/login"
            className="px-6 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
          >
            立即登录
          </Link>
        </div>
      </Layout>
    );
  }

  const orders = getUserOrders(currentUser.id);
  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'paid' || o.status === 'shipped');
  const upcomingBookings = bookings.filter(
    (b) => b.status === 'pending' || b.status === 'confirmed'
  );
  const expiringDevices = devices.filter((d) => d.filterRemindDays <= 30);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = [
    { icon: Package, label: '我的订单', value: pendingOrders.length.toString(), href: '/orders' },
    { icon: Calendar, label: '服务预约', value: upcomingBookings.length.toString(), href: '#' },
    { icon: RefreshCw, label: '滤芯订阅', value: subscriptions.length.toString(), href: '#' },
    { icon: Bell, label: '消息中心', value: '0', href: '#' }
  ];

  return (
    <Layout title="我的">
      {/* User Info */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 h-40 bg-gradient-to-br from-sky-400 to-emerald-400" />
        <div className="relative pt-8 pb-6 px-4">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-white shadow-lg overflow-hidden">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-white">
              <h2 className="text-xl font-bold">{currentUser.name}</h2>
              <p className="text-white/80 text-sm">{currentUser.email}</p>
            </div>
            <button className="ml-auto p-2 text-white/80 hover:text-white">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="px-4 -mt-4">
        <div className="bg-white rounded-xl shadow-md p-4 grid grid-cols-4 gap-2">
          {menuItems.map((item) => (
            <Link key={item.label} to={item.href} className="text-center">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-sky-50 flex items-center justify-center mx-auto mb-2">
                  <item.icon className="w-5 h-5 text-sky-500" />
                </div>
                {parseInt(item.value) > 0 && (
                  <span className="absolute -top-1 right-1/2 transform translate-x-4 w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">
                    {item.value}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-600">{item.label}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Points Card */}
      <section className="px-4 py-4">
        <div className="bg-gradient-to-r from-sky-500 to-sky-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-80">我的积分</p>
              <p className="text-3xl font-bold mt-1">{points}</p>
            </div>
            <Link
              to="/points"
              className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-full text-sm transition-colors"
            >
              积分中心
            </Link>
          </div>
          <div className="flex gap-3 mt-4">
            <Link
              to="/redeem"
              className="flex-1 flex items-center justify-center gap-2 bg-white/20 hover:bg-white/30 py-2 rounded-lg text-sm transition-colors"
            >
              <Gift className="w-4 h-4" />
              积分兑换
            </Link>
            <Link
              to="/referral"
              className="flex-1 flex items-center justify-center gap-2 bg-white/20 hover:bg-white/30 py-2 rounded-lg text-sm transition-colors"
            >
              <Users className="w-4 h-4" />
              推荐有礼
            </Link>
          </div>
        </div>
      </section>

      {/* My Devices */}
      <section className="px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">我的设备</h2>
          <Link to="#" className="flex items-center text-sky-500 text-sm">
            管理设备
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        {devices.length > 0 ? (
          <div className="space-y-3">
            {devices.map((device) => (
              <DeviceCard key={device.id} device={device} />
            ))}
          </div>
        ) : (
          <div className="bg-gray-50 rounded-xl p-8 text-center">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">暂无设备</p>
            <Link to="/service" className="inline-block mt-3 text-sky-500 text-sm">
              去选购设备
            </Link>
          </div>
        )}
      </section>

      {/* Expiring Filters Alert */}
      {expiringDevices.length > 0 && (
        <section className="px-4 py-2">
          <div className="bg-orange-50 rounded-xl p-4">
            <div className="flex items-center mb-2">
              <Bell className="w-5 h-5 text-orange-500 mr-2" />
              <h3 className="font-semibold text-orange-700">滤芯到期提醒</h3>
            </div>
            <p className="text-sm text-orange-600">
              您有 {expiringDevices.length} 台设备的滤芯即将到期或已过期，建议及时更换以保证净水效果。
            </p>
            <Link
              to="/service"
              className="inline-block mt-3 text-orange-500 font-medium text-sm"
            >
              立即预约更换
            </Link>
          </div>
        </section>
      )}

      {/* Menu List */}
      <section className="px-4 py-4">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <Link to="#" className="flex items-center justify-between px-4 py-4 border-b hover:bg-gray-50">
            <div className="flex items-center">
              <User className="w-5 h-5 text-gray-400 mr-3" />
              <span className="text-gray-700">个人资料</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </Link>
          <Link to="#" className="flex items-center justify-between px-4 py-4 border-b hover:bg-gray-50">
            <div className="flex items-center">
              <Settings className="w-5 h-5 text-gray-400 mr-3" />
              <span className="text-gray-700">账户设置</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </Link>
          <Link to="/returns" className="flex items-center justify-between px-4 py-4 border-b hover:bg-gray-50">
            <div className="flex items-center">
              <RefreshCw className="w-5 h-5 text-gray-400 mr-3" />
              <span className="text-gray-700">退换货</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </Link>
          <Link to="/support" className="flex items-center justify-between px-4 py-4 border-b hover:bg-gray-50">
            <div className="flex items-center">
              <MessageCircle className="w-5 h-5 text-gray-400 mr-3" />
              <span className="text-gray-700">客服中心</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </Link>
          <button 
            onClick={handleLogout}
            className="flex items-center justify-between px-4 py-4 w-full hover:bg-gray-50"
          >
            <div className="flex items-center">
              <LogOut className="w-5 h-5 text-gray-400 mr-3" />
              <span className="text-gray-700">退出登录</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </section>

      {/* Version */}
      <div className="text-center py-4">
        <p className="text-gray-400 text-xs">水哪吒净水 v1.0.0</p>
      </div>
    </Layout>
  );
}

export default ProfilePage;
