import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, Share2, CheckCircle, Users, Gift, ChevronRight } from 'lucide-react';
import { useUserStore } from '../stores/userStore';
import { usePointsStore } from '../stores/pointsStore';

const ReferralPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, getReferralRecords } = useUserStore();
  const referralRecords = getReferralRecords();
  const { points } = usePointsStore();
  
  const [copied, setCopied] = useState(false);
  
  const referralCode = currentUser?.referralCode || '------';
  
  // 统计数据
  const totalReferrals = referralRecords.length;
  const totalPointsEarned = referralRecords.reduce((sum, r) => sum + r.pointsEarned, 0);

  // 复制推荐码
  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('复制失败', err);
    }
  };

  // 复制分享文案
  const handleCopyShareText = async () => {
    const shareText = `我在水哪吒净水平台发现了超值的净水产品和服务！注册时填写我的邀请码【${referralCode}】，你我可以各得30积分！快来体验吧~`;
    try {
      await navigator.clipboard.writeText(shareText);
      alert('分享文案已复制到剪贴板');
    } catch (err) {
      console.error('复制失败', err);
    }
  };

  // 格式化时间
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 顶部导航 */}
      <div className="bg-white sticky top-0 z-10">
        <div className="flex items-center justify-between h-14 px-4">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2">
            <ArrowLeft className="w-5 h-5 text-gray-900" />
          </button>
          <h1 className="text-base font-semibold text-gray-900">推荐有礼</h1>
          <div className="w-9" />
        </div>
      </div>

      {/* 推荐码卡片 */}
      <div className="bg-gradient-to-br from-sky-500 to-sky-600 mx-4 mt-4 rounded-xl p-6 text-white">
        <div className="text-center">
          <p className="text-sm opacity-80 mb-2">我的推荐码</p>
          <p className="text-4xl font-bold tracking-widest mb-4">{referralCode}</p>
          <button
            onClick={handleCopyCode}
            className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 px-6 py-2 rounded-full text-sm transition-colors"
          >
            {copied ? (
              <>
                <CheckCircle className="w-4 h-4" />
                已复制
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                复制推荐码
              </>
            )}
          </button>
        </div>
      </div>

      {/* 活动规则 */}
      <div className="mx-4 mt-4 bg-white rounded-xl p-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">活动规则</h3>
        <ul className="space-y-2 text-sm text-gray-600">
          <li className="flex items-start gap-2">
            <span className="text-sky-500 font-medium">1.</span>
            好友注册时填写您的推荐码，双方均可获得奖励
          </li>
          <li className="flex items-start gap-2">
            <span className="text-sky-500 font-medium">2.</span>
            您获得 <span className="text-sky-500 font-medium">50积分</span> 奖励
          </li>
          <li className="flex items-start gap-2">
            <span className="text-sky-500 font-medium">3.</span>
            好友获得 <span className="text-sky-500 font-medium">30积分</span> 额外奖励
          </li>
          <li className="flex items-start gap-2">
            <span className="text-sky-500 font-medium">4.</span>
            推荐人数无上限，多推多得
          </li>
        </ul>
      </div>

      {/* 分享按钮 */}
      <div className="px-4 mt-4">
        <button
          onClick={handleCopyShareText}
          className="w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 text-white py-3 rounded-xl font-medium transition-colors"
        >
          <Share2 className="w-5 h-5" />
          复制分享文案
        </button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 gap-3 px-4 mt-4">
        <div className="bg-white rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-sky-500">{totalReferrals}</p>
          <p className="text-sm text-gray-400 mt-1">推荐人数</p>
        </div>
        <div className="bg-white rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-emerald-500">{totalPointsEarned}</p>
          <p className="text-sm text-gray-400 mt-1">获得积分</p>
        </div>
      </div>

      {/* 推荐记录 */}
      <div className="px-4 mt-4">
        <h2 className="text-base font-semibold text-gray-900 mb-3">推荐记录</h2>
        {referralRecords.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center text-gray-400">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>暂无推荐记录</p>
            <p className="text-sm mt-1">分享推荐码给好友吧</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl overflow-hidden">
            {referralRecords.map((record, index) => (
              <div
                key={record.id}
                className={`flex items-center justify-between p-4 ${
                  index !== referralRecords.length - 1 ? 'border-b border-gray-100' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center">
                    <Users className="w-5 h-5 text-sky-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{record.refereeName}</p>
                    <p className="text-xs text-gray-400">{formatTime(record.time)} 注册</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-emerald-500 font-medium">+{record.pointsEarned}积分</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 积分中心入口 */}
      <div className="px-4 mt-4 mb-4">
        <button
          onClick={() => navigate('/points')}
          className="w-full flex items-center justify-between bg-white rounded-xl p-4 hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Gift className="w-5 h-5 text-sky-500" />
            <span className="text-sm text-gray-900">查看我的积分</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-sky-500 font-medium">{points}积分</span>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
        </button>
      </div>
    </div>
  );
};

export default ReferralPage;
