import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Gift, CheckCircle, X } from 'lucide-react';
import { usePointsStore } from '../stores/pointsStore';
import { redeemGifts } from '../data/mockData';
import type { RedeemGift, RedemptionRecord } from '../types';

const RedeemPage: React.FC = () => {
  const navigate = useNavigate();
  const { points, redeemPoints, addRedemption, getRedemptions } = usePointsStore();
  const redemptions = getRedemptions();
  
  const [showModal, setShowModal] = useState(false);
  const [selectedGift, setSelectedGift] = useState<RedeemGift | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  // 格式化时间
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
  };

  // 点击礼品
  const handleGiftClick = (gift: RedeemGift) => {
    if (points < gift.points || gift.stock <= 0) return;
    setSelectedGift(gift);
    setShowModal(true);
  };

  // 确认兑换
  const handleConfirmRedeem = () => {
    if (!selectedGift) return;
    
    const success = redeemPoints(selectedGift.points);
    if (success) {
      const record: RedemptionRecord = {
        id: `redemption-${Date.now()}`,
        giftId: selectedGift.id,
        giftName: selectedGift.name,
        points: selectedGift.points,
        time: Date.now(),
        status: 'completed',
      };
      addRedemption(record);
      setShowModal(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 顶部导航 */}
      <div className="bg-white sticky top-0 z-10">
        <div className="flex items-center justify-between h-14 px-4">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2">
            <ArrowLeft className="w-5 h-5 text-gray-900" />
          </button>
          <h1 className="text-base font-semibold text-gray-900">积分兑换</h1>
          <div className="w-9" />
        </div>
      </div>

      {/* 积分余额 */}
      <div className="bg-gradient-to-r from-sky-500 to-sky-600 mx-4 mt-4 rounded-xl p-4 text-white">
        <p className="text-sm opacity-80">可用积分</p>
        <p className="text-3xl font-bold mt-1">{points}</p>
      </div>

      {/* 礼品网格 */}
      <div className="px-4 py-4">
        <h2 className="text-base font-semibold text-gray-900 mb-3">兑换礼品</h2>
        <div className="grid grid-cols-2 gap-3">
          {redeemGifts.map((gift) => {
            const canRedeem = points >= gift.points && gift.stock > 0;
            return (
              <button
                key={gift.id}
                onClick={() => handleGiftClick(gift)}
                disabled={!canRedeem}
                className={`bg-white rounded-xl p-4 text-left transition-all ${
                  canRedeem ? 'hover:shadow-md active:scale-98' : 'opacity-60'
                }`}
              >
                <div className="text-4xl text-center mb-3">{gift.image}</div>
                <h3 className="text-sm font-medium text-gray-900 mb-1 truncate">{gift.name}</h3>
                <p className="text-xs text-gray-400 mb-2 line-clamp-2">{gift.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-sky-500 font-semibold">{gift.points}积分</span>
                  <span className="text-xs text-gray-400">库存{gift.stock}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 兑换记录 */}
      {redemptions.length > 0 && (
        <div className="px-4 py-2">
          <h2 className="text-base font-semibold text-gray-900 mb-3">兑换记录</h2>
          <div className="bg-white rounded-xl overflow-hidden">
            {redemptions.map((record, index) => (
              <div
                key={record.id}
                className={`flex items-center justify-between p-4 ${
                  index !== redemptions.length - 1 ? 'border-b border-gray-100' : ''
                }`}
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{record.giftName}</p>
                  <p className="text-xs text-gray-400">{formatTime(record.time)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-red-500 font-medium">-{record.points}积分</p>
                  <p className="text-xs text-emerald-500">
                    {record.status === 'completed' ? '已兑换' : '处理中'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 兑换确认弹窗 */}
      {showModal && selectedGift && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6">
            <div className="text-center">
              <div className="text-5xl mb-4">{selectedGift.image}</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{selectedGift.name}</h3>
              <p className="text-gray-400 text-sm mb-4">{selectedGift.description}</p>
              <p className="text-sky-500 text-2xl font-bold mb-4">{selectedGift.points}积分</p>
              <p className="text-gray-400 text-sm mb-6">
                兑换后积分余额: <span className="text-gray-900 font-medium">{points - selectedGift.points}</span>
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 font-medium"
                >
                  取消
                </button>
                <button
                  onClick={handleConfirmRedeem}
                  className="flex-1 py-3 rounded-xl bg-sky-500 text-white font-medium"
                >
                  确认兑换
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 成功提示 */}
      {showSuccess && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/80 text-white px-6 py-4 rounded-xl z-50 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          兑换成功
        </div>
      )}
    </div>
  );
};

export default RedeemPage;
