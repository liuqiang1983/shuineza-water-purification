import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type NotificationType = 'success' | 'info' | 'warning' | 'error';

export interface Notification {
  id: string;
  message: string;
  type: NotificationType;
  duration?: number;
  createdAt: number;
  read: boolean;
}

interface NotificationState {
  notifications: Notification[];
  currentNotification: Notification | null;
  unreadCount: number;
  
  // 显示通知（临时显示）
  showNotification: (message: string, type: NotificationType, duration?: number) => void;
  
  // 添加到历史记录
  addToHistory: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  
  // 清除当前通知
  clearCurrentNotification: () => void;
  
  // 标记已读
  markAsRead: (id: string) => void;
  
  // 全部已读
  markAllAsRead: () => void;
  
  // 清空历史
  clearHistory: () => void;
  
  // 获取最近通知
  getRecentNotifications: (limit?: number) => Notification[];
}

const generateId = () => `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: [],
      currentNotification: null,
      unreadCount: 0,

      showNotification: (message: string, type: NotificationType, duration: number = 3000) => {
        const notification: Notification = {
          id: generateId(),
          message,
          type,
          duration,
          createdAt: Date.now(),
          read: false,
        };
        
        // 设置当前显示的通知
        set({ currentNotification: notification });
        
        // 添加到历史记录
        set((state) => ({
          notifications: [notification, ...state.notifications].slice(0, 50), // 最多保留50条
          unreadCount: state.unreadCount + 1,
        }));
        
        // 自动清除
        setTimeout(() => {
          set({ currentNotification: null });
        }, duration);
      },

      addToHistory: (notification) => {
        const newNotification: Notification = {
          ...notification,
          id: generateId(),
          createdAt: Date.now(),
          read: false,
        };
        
        set((state) => ({
          notifications: [newNotification, ...state.notifications].slice(0, 50),
          unreadCount: state.unreadCount + 1,
        }));
      },

      clearCurrentNotification: () => {
        set({ currentNotification: null });
      },

      markAsRead: (id: string) => {
        set((state) => {
          const notifications = state.notifications.map(n =>
            n.id === id ? { ...n, read: true } : n
          );
          const unreadCount = notifications.filter(n => !n.read).length;
          return { notifications, unreadCount };
        });
      },

      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map(n => ({ ...n, read: true })),
          unreadCount: 0,
        }));
      },

      clearHistory: () => {
        set({ notifications: [], unreadCount: 0 });
      },

      getRecentNotifications: (limit: number = 10) => {
        return get().notifications.slice(0, limit);
      },
    }),
    {
      name: 'notification-storage',
      partialize: (state) => ({
        notifications: state.notifications,
        unreadCount: state.unreadCount,
      }),
    }
  )
);
