import { NavLink } from 'react-router-dom';
import { Home, Zap, ShoppingCart, User } from 'lucide-react';
import { useAppStore } from '../stores/appStore';
import { useCartStore } from '../stores/cartStore';
import type { TabType } from '../types';

const navItems: { path: TabType; label: string; icon: typeof Home }[] = [
  { path: 'home', label: '首页', icon: Home },
  { path: 'seckill', label: '秒杀', icon: Zap },
  { path: 'cart', label: '购物车', icon: ShoppingCart },
  { path: 'profile', label: '我的', icon: User }
];

export function BottomNav() {
  const { currentTab, setCurrentTab } = useAppStore();
  const getItemCount = useCartStore((state) => state.getItemCount);
  const cartCount = getItemCount();

  const getNavPath = (tab: TabType): string => {
    switch (tab) {
      case 'home':
        return '/';
      case 'seckill':
        return '/seckill';
      case 'cart':
        return '/cart';
      case 'profile':
        return '/profile';
      default:
        return '/';
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 lg:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
        {navItems.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={getNavPath(path)}
            onClick={() => setCurrentTab(path)}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center w-16 h-full transition-all relative active:scale-95 ${
                isActive || currentTab === path
                  ? 'text-sky-500'
                  : 'text-gray-500'
              }`
            }
          >
            <div className="relative">
              <Icon className="w-5 h-5" />
              {/* 购物车角标 */}
              {path === 'cart' && cartCount > 0 && (
                <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] bg-red-500 text-white text-xs font-medium rounded-full flex items-center justify-center px-1">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </div>
            <span className="text-xs mt-1">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
