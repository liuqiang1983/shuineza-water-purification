import { useEffect } from 'react';
import { Header } from './Header';
import { BottomNav } from './BottomNav';
import { NotificationBanner } from './NotificationBanner';
import { useNotificationStore } from '../stores/notificationStore';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  showBack?: boolean;
}

export function Layout({ children, title, showBack }: LayoutProps) {
  const showNotification = useNotificationStore(state => state.showNotification);

  // 监听全局通知事件
  useEffect(() => {
    const handleNotification = (event: CustomEvent<{ message: string; type: 'success' | 'info' | 'warning' | 'error' }>) => {
      showNotification(event.detail.message, event.detail.type);
    };

    window.addEventListener('notification', handleNotification as EventListener);
    return () => {
      window.removeEventListener('notification', handleNotification as EventListener);
    };
  }, [showNotification]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title={title} showBack={showBack} />
      <NotificationBanner />
      <main className="pb-20 lg:pb-8 pt-2">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
