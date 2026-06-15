import { useState, useEffect, memo } from 'react';
import { Bell, BellRing, Clock, Zap } from 'lucide-react';
import { useSeckillStore } from '../stores/seckillStore';

interface CountdownTime {
  hours: number;
  minutes: number;
  seconds: number;
}

// 内部组件
const SeckillBannerInner = () => {
  const { 
    sessions, 
    products, 
    getCurrentSession, 
    getNextSession, 
    setReminder, 
    hasReminder,
    updateSessionStatus 
  } = useSeckillStore();
  
  const [countdown, setCountdown] = useState<CountdownTime>({ hours: 0, minutes: 0, seconds: 0 });
  const [showToast, setShowToast] = useState(false);

  // 更新场次状态和倒计时
  useEffect(() => {
    const updateCountdown = () => {
      updateSessionStatus();
      
      const now = new Date();
      const currentSession = getCurrentSession();
      const nextSession = getNextSession();
      
      // 确定目标时间
      let targetHour: number;
      if (currentSession) {
        // 当前场次进行中，显示到结束的倒计时
        targetHour = currentSession.endTime;
      } else if (nextSession) {
        // 下一场次即将开始
        targetHour = nextSession.startTime;
      } else {
        // 所有场次已结束，显示明天早场
        targetHour = 10;
      }
      
      const targetTime = new Date(now);
      targetTime.setHours(targetHour, 0, 0, 0);
      
      // 如果目标时间已过，加24小时
      if (targetTime <= now) {
        targetTime.setTime(targetTime.getTime() + 24 * 60 * 60 * 1000);
      }
      
      const diff = targetTime.getTime() - now.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      setCountdown({ hours, minutes, seconds });
    };
    
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [getCurrentSession, getNextSession, updateSessionStatus]);

  // 获取下一场或当前场的商品
  const getDisplayProducts = () => {
    const currentSession = getCurrentSession();
    const nextSession = getNextSession();
    const targetSession = currentSession || nextSession;
    
    if (!targetSession) return [];
    
    return products.filter(p => 
      p.sessionId === targetSession.id && 
      (p.status === 'upcoming' || p.status === 'ongoing')
    ).slice(0, 4);
  };

  const displayProducts = getDisplayProducts();
  const currentSession = getCurrentSession();
  const nextSession = getNextSession();
  const activeSession = currentSession || nextSession;

  const handleSetReminder = () => {
    if (activeSession) {
      setReminder(activeSession.id);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
    }
  };

  const isReminded = activeSession ? hasReminder(activeSession.id) : false;

  return (
    <section className="relative overflow-hidden">
      {/* 主横幅背景 */}
      <div className="bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 px-4 py-6">
        {/* 场次标签 */}
        <div className="flex items-center justify-center space-x-3 mb-4">
          {sessions.map((session) => (
            <div
              key={session.id}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                session.status === 'ongoing'
                  ? 'bg-white text-red-500 shadow-lg scale-110'
                  : session.status === 'upcoming'
                  ? 'bg-white/20 text-white border border-white/30'
                  : 'bg-white/10 text-white/60'
              }`}
            >
              {session.name}
              {session.status === 'ongoing' && (
                <span className="ml-1 inline-flex items-center">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse mr-1" />
                  进行中
                </span>
              )}
            </div>
          ))}
        </div>

        {/* 大幅倒计时 */}
        <div className="text-center mb-4">
          <div className="flex items-center justify-center text-white/90 text-sm mb-2">
            <Clock className="w-4 h-4 mr-1" />
            {currentSession ? '距离本场结束' : '距离下一场秒杀'}
          </div>
          <div className="flex items-center justify-center space-x-2">
            <TimeBlock value={countdown.hours} label="时" />
            <span className="text-white text-2xl font-bold animate-pulse">:</span>
            <TimeBlock value={countdown.minutes} label="分" />
            <span className="text-white text-2xl font-bold animate-pulse">:</span>
            <TimeBlock value={countdown.seconds} label="秒" />
          </div>
        </div>

        {/* 提醒按钮 */}
        {!currentSession && activeSession && (
          <div className="text-center">
            <button
              onClick={handleSetReminder}
              disabled={isReminded}
              className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium transition-all ${
                isReminded
                  ? 'bg-white/20 text-white cursor-not-allowed'
                  : 'bg-white text-orange-500 hover:shadow-lg hover:scale-105'
              }`}
            >
              {isReminded ? (
                <>
                  <BellRing className="w-4 h-4 mr-2" />
                  已设置提醒
                </>
              ) : (
                <>
                  <Bell className="w-4 h-4 mr-2" />
                  开启提醒
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* 下一场预告 */}
      {displayProducts.length > 0 && (
        <div className="bg-gradient-to-b from-orange-50 to-white px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center">
              <Zap className="w-4 h-4 text-orange-500 mr-1" />
              <span className="text-sm font-medium text-gray-800">
                {currentSession ? '本场热卖' : `${activeSession?.name || ''}预告`}
              </span>
            </div>
            {activeSession && (
              <span className="text-xs text-gray-500">
                {activeSession.startTime}:00 开始
              </span>
            )}
          </div>
          
          <div className="grid grid-cols-4 gap-2">
            {displayProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-lg p-2 shadow-sm">
                <div className="aspect-square rounded-md overflow-hidden mb-2">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-xs font-medium text-gray-800 truncate">{product.name}</div>
                <div className="flex items-baseline space-x-1 mt-1">
                  <span className="text-red-500 text-sm font-bold">¥{product.seckillPrice}</span>
                  <span className="text-gray-400 text-xs line-through">¥{product.originalPrice}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Toast 提示 */}
      {showToast && (
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black/70 text-white px-6 py-3 rounded-lg z-50 animate-fade-in">
          <div className="flex items-center">
            <BellRing className="w-5 h-5 mr-2 text-green-400" />
            已设置提醒，开抢前将通知您
          </div>
        </div>
      )}
    </section>
  );
}

// 使用React.memo优化，避免不必要的重渲染
export const SeckillBanner = memo(SeckillBannerInner);

// 倒计时数字块组件
function TimeBlock({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="bg-gray-900 text-white text-2xl md:text-3xl font-bold rounded-lg px-3 py-2 min-w-[48px] md:min-w-[56px] text-center">
        {String(value).padStart(2, '0')}
      </div>
      <span className="text-white/70 text-xs mt-1">{label}</span>
    </div>
  );
}
