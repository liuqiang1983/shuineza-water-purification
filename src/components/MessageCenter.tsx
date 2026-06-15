import { X, CheckCircle, Info, AlertTriangle, XCircle, Bell } from 'lucide-react';
import { useNotificationStore, type NotificationType } from '../stores/notificationStore';

interface MessageCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

const typeConfig: Record<NotificationType, { bgColor: string; icon: React.ReactNode }> = {
  success: { bgColor: 'bg-emerald-100 text-emerald-600', icon: <CheckCircle className="w-5 h-5" /> },
  info: { bgColor: 'bg-sky-100 text-sky-600', icon: <Info className="w-5 h-5" /> },
  warning: { bgColor: 'bg-amber-100 text-amber-600', icon: <AlertTriangle className="w-5 h-5" /> },
  error: { bgColor: 'bg-red-100 text-red-600', icon: <XCircle className="w-5 h-5" /> },
};

export function MessageCenter({ isOpen, onClose }: MessageCenterProps) {
  const notifications = useNotificationStore(state => state.getRecentNotifications(10));
  const unreadCount = useNotificationStore(state => state.unreadCount);
  const markAllAsRead = useNotificationStore(state => state.markAllAsRead);
  const markAsRead = useNotificationStore(state => state.markAsRead);

  if (!isOpen) return null;

  const formatTime = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
    return new Date(timestamp).toLocaleDateString('zh-CN');
  };

  return (
    <>
      {/* 遮罩层 */}
      <div className="fixed inset-0 bg-black/50 z-[60]" onClick={onClose} />
      
      {/* 消息中心弹窗 */}
      <div className="fixed top-0 right-0 h-full w-full max-w-sm bg-white shadow-xl z-[70] animate-slide-in-right">
        {/* 头部 */}
        <div className="sticky top-0 bg-white border-b px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-sky-500" />
            <h2 className="text-lg font-semibold text-gray-800">消息中心</h2>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-sm text-sky-500 hover:text-sky-600"
              >
                全部已读
              </button>
            )}
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 消息列表 */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>暂无消息</p>
            </div>
          ) : (
            notifications.map((notification) => {
              const config = typeConfig[notification.type];
              return (
                <div
                  key={notification.id}
                  onClick={() => markAsRead(notification.id)}
                  className={`relative p-4 rounded-lg border transition-all cursor-pointer hover:shadow-md ${
                    notification.read ? 'bg-gray-50 border-gray-100' : 'bg-white border-sky-200'
                  }`}
                >
                  {!notification.read && (
                    <div className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full" />
                  )}
                  <div className="flex items-start gap-3">
                    <div className={`flex-shrink-0 p-2 rounded-full ${config.bgColor}`}>
                      {config.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm ${notification.read ? 'text-gray-600' : 'text-gray-800 font-medium'}`}>
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatTime(notification.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <style>{`
        @keyframes slide-in-right {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.3s ease-out;
        }
      `}</style>
    </>
  );
}
