import React from 'react';
import { Clock, Bell } from 'lucide-react';
import { useCountdown, formatTime } from '../hooks/useCountdown';
import type { SeckillSession } from '../types';

interface CountdownBannerProps {
  seckillSession: SeckillSession;
  endTime: Date;
  onSetReminder?: () => void;
  hasReminder?: boolean;
}

const CountdownBanner: React.FC<CountdownBannerProps> = ({
  seckillSession,
  endTime,
  onSetReminder,
  hasReminder = false,
}) => {
  const countdown = useCountdown(endTime);
  const isEnded = countdown.totalSeconds <= 0;

  // 判断是"距离开始"还是"距离结束"
  const now = new Date();
  const currentHour = now.getHours();
  const isOngoing = currentHour >= seckillSession.startTime && currentHour < seckillSession.endTime;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 p-6 text-white shadow-lg">
      {/* 背景装饰 */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
      
      <div className="relative z-10">
        {/* 场次标签 */}
        <div className="flex items-center gap-3 mb-4">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            isOngoing 
              ? 'bg-white text-sky-600 animate-pulse' 
              : 'bg-white/20 text-white'
          }`}>
            {seckillSession.name}
          </span>
          {isOngoing && (
            <span className="flex items-center gap-1 text-sm">
              <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
              进行中
            </span>
          )}
        </div>

        {/* 倒计时标题 */}
        <div className="flex items-center gap-2 mb-4">
          <Clock size={20} />
          <span className="text-lg font-medium">
            {isEnded 
              ? '活动已结束' 
              : isOngoing 
                ? '距离结束还有' 
                : '距离开始还有'}
          </span>
        </div>

        {/* 倒计时数字 */}
        {!isEnded && (
          <div className="flex items-center gap-2 mb-4">
            <div className="bg-gray-900 rounded-lg px-4 py-2 min-w-[60px] text-center">
              <span className="text-3xl font-bold font-mono">{formatTime(countdown.hours)}</span>
            </div>
            <span className="text-2xl font-bold">:</span>
            <div className="bg-gray-900 rounded-lg px-4 py-2 min-w-[60px] text-center">
              <span className="text-3xl font-bold font-mono">{formatTime(countdown.minutes)}</span>
            </div>
            <span className="text-2xl font-bold">:</span>
            <div className="bg-gray-900 rounded-lg px-4 py-2 min-w-[60px] text-center">
              <span className="text-3xl font-bold font-mono">{formatTime(countdown.seconds)}</span>
            </div>
          </div>
        )}

        {/* 设置提醒按钮 */}
        {!isOngoing && !isEnded && onSetReminder && (
          <button
            onClick={onSetReminder}
            disabled={hasReminder}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              hasReminder
                ? 'bg-white/20 text-white/70 cursor-not-allowed'
                : 'bg-white text-sky-600 hover:bg-gray-100'
            }`}
          >
            <Bell size={16} />
            <span className="text-sm font-medium">
              {hasReminder ? '已设置提醒' : '设置开抢提醒'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};

export default CountdownBanner;
