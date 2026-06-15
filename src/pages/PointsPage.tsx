import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Gift, Users, ChevronRight, Plus, Minus, Award, Calendar, ShoppingBag } from 'lucide-react';
import { usePointsStore } from '../stores/pointsStore';
import type { PointsTransaction } from '../types';

const PointsPage: React.FC = () => {
  const navigate = useNavigate();
  const { points, getTransactions } = usePointsStore();
  const transactions = getTransactions();

  // 获取方式数据
  const earnMethods = [
    { icon: Users, title: '推荐好友注册', points: 50, color: 'text-sky-500' },
    { icon: Award, title: '新用户注册', points: 30, color: 'text-emerald-500' },
    { icon: ShoppingBag, title: '首次下单', points: 100, color: 'text-orange-500' },
    { icon: Calendar, title: '每日签到', points: 5, color: 'text-purple-500' },
  ];

  // 格式化时间
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  // 获取交易图标和颜色
  const getTransactionStyle = (type: PointsTransaction['type']) => {
    return type === 'earn' 
      ? { icon: Plus, color: 'text-emerald-500', sign: '+' }
      : { icon: Minus, color: 'text-red-500', sign: '-' };
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 顶部积分卡片 */}
      <div className="bg-gradient-to-br from-sky-500 to-sky-600 px-6 py-8 text-white">
        <div className="text-center">
          <p className="text-sm opacity-80 mb-2">当前积分</p>
          <p className="text-5xl font-bold mb-4 animate-pulse">{points}</p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => navigate('/redeem')}
              className="flex items-center gap-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-full text-sm transition-colors"
            >
              <Gift className="w-4 h-4" />
              兑换商城
            </button>
            <button
              onClick={() => navigate('/referral')}
              className="flex items-center gap-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-full text-sm transition-colors"
            >
              <Users className="w-4 h-4" />
              推荐有礼
            </button>
          </div>
        </div>
      </div>

      {/* 积分获取方式 */}
      <div className="px-4 py-4">
        <h2 className="text-base font-semibold text-gray-900 mb-3">获取积分</h2>
        <div className="grid grid-cols-4 gap-2">
          {earnMethods.map((method, index) => (
            <div key={index} className="bg-white rounded-xl p-3 text-center">
              <method.icon className={`w-6 h-6 mx-auto mb-2 ${method.color}`} />
              <p className="text-xs text-gray-600 mb-1">{method.title}</p>
              <p className="text-sm font-semibold text-sky-500">+{method.points}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 积分流水 */}
      <div className="px-4 py-2">
        <h2 className="text-base font-semibold text-gray-900 mb-3">积分明细</h2>
        {transactions.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center text-gray-400">
            <Gift className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>暂无积分记录</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl overflow-hidden">
            {transactions.map((transaction, index) => {
              const style = getTransactionStyle(transaction.type);
              return (
                <div
                  key={transaction.id}
                  className={`flex items-center justify-between p-4 ${
                    index !== transactions.length - 1 ? 'border-b border-gray-100' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      transaction.type === 'earn' ? 'bg-emerald-50' : 'bg-red-50'
                    }`}>
                      <style.icon className={`w-5 h-5 ${style.color}`} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{transaction.reason}</p>
                      <p className="text-xs text-gray-400">{formatTime(transaction.time)}</p>
                    </div>
                  </div>
                  <p className={`font-semibold ${style.color}`}>
                    {style.sign}{transaction.amount}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 快捷入口 */}
      <div className="px-4 py-4">
        <div className="bg-white rounded-xl overflow-hidden">
          <button
            onClick={() => navigate('/redeem')}
            className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Gift className="w-5 h-5 text-sky-500" />
              <span className="text-sm text-gray-900">积分兑换商城</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
          <div className="border-t border-gray-100" />
          <button
            onClick={() => navigate('/referral')}
            className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-emerald-500" />
              <span className="text-sm text-gray-900">推荐好友得积分</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PointsPage;
