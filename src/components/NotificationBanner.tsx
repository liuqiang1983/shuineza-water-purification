import { useEffect, useState } from 'react';
import { CheckCircle, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useNotificationStore, type NotificationType } from '../stores/notificationStore';

const typeConfig: Record<NotificationType, { bgColor: string; textColor: string; icon: React.ReactNode }> = {
  success: {
    bgColor: 'bg-emerald-500',
    textColor: 'text-white',
    icon: <CheckCircle className="w-5 h-5" />,
  },
  info: {
    bgColor: 'bg-sky-500',
    textColor: 'text-white',
    icon: <Info className="w-5 h-5" />,
  },
  warning: {
    bgColor: 'bg-amber-500',
    textColor: 'text-white',
    icon: <AlertTriangle className="w-5 h-5" />,
  },
  error: {
    bgColor: 'bg-red-500',
    textColor: 'text-white',
    icon: <XCircle className="w-5 h-5" />,
  },
};

export function NotificationBanner() {
  const currentNotification = useNotificationStore(state => state.currentNotification);
  const clearCurrentNotification = useNotificationStore(state => state.clearCurrentNotification);
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    if (currentNotification) {
      setIsVisible(true);
      setIsLeaving(false);
    }
  }, [currentNotification?.id]);

  const handleClose = () => {
    setIsLeaving(true);
    setTimeout(() => {
      setIsVisible(false);
      clearCurrentNotification();
    }, 300);
  };

  if (!currentNotification || !isVisible) {
    return null;
  }

  const config = typeConfig[currentNotification.type];

  return (
    <div
      className={`fixed top-16 lg:top-20 left-1/2 -translate-x-1/2 z-[100] max-w-md w-[calc(100%-2rem)] transition-all duration-300 ${
        isLeaving ? 'opacity-0 -translate-y-4' : 'opacity-100 translate-y-0 animate-slide-down'
      }`}
    >
      <div className={`${config.bgColor} ${config.textColor} rounded-lg shadow-lg px-4 py-3 flex items-center gap-3`}>
        <div className="flex-shrink-0">
          {config.icon}
        </div>
        <p className="flex-1 text-sm font-medium">{currentNotification.message}</p>
        <button
          onClick={handleClose}
          className="flex-shrink-0 p-1 hover:bg-white/20 rounded transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      
      <style>{`
        @keyframes slide-down {
          from {
            opacity: 0;
            transform: translateY(-1rem);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slide-down {
          animation: slide-down 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
