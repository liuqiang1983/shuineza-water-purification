import { useState } from 'react';
import { Search, Coins, TrendingUp, TrendingDown, Eye, Settings, X, Plus, Minus } from 'lucide-react';
import { usePointsStore } from '../../stores/pointsStore';

// Mock 用户积分数据
const mockUserPoints = [
  { id: '1', name: '张三', email: 'zhangsan@example.com', currentPoints: 580, totalEarned: 850, totalSpent: 270 },
  { id: '2', name: '李四', email: 'lisi@example.com', currentPoints: 320, totalEarned: 500, totalSpent: 180 },
  { id: '3', name: '王五', email: 'wangwu@example.com', currentPoints: 150, totalEarned: 200, totalSpent: 50 },
  { id: '4', name: '赵六', email: 'zhaoliu@example.com', currentPoints: 890, totalEarned: 1200, totalSpent: 310 },
  { id: '5', name: '钱七', email: 'qianqi@example.com', currentPoints: 45, totalEarned: 100, totalSpent: 55 },
  { id: '6', name: '孙八', email: 'sunba@example.com', currentPoints: 670, totalEarned: 800, totalSpent: 130 },
  { id: '7', name: '周九', email: 'zhoujiu@example.com', currentPoints: 230, totalEarned: 300, totalSpent: 70 },
  { id: '8', name: '吴十', email: 'wushi@example.com', currentPoints: 410, totalEarned: 600, totalSpent: 190 },
];

// Mock 积分流水
const mockTransactions = [
  { id: 't1', type: 'earn' as const, amount: 100, reason: '新用户注册赠送', time: '2024-01-15 10:30' },
  { id: 't2', type: 'earn' as const, amount: 50, reason: '推荐好友注册', time: '2024-01-16 14:20' },
  { id: 't3', type: 'earn' as const, amount: 100, reason: '首次下单奖励', time: '2024-01-17 09:15' },
  { id: 't4', type: 'redeem' as const, amount: 150, reason: '兑换水质检测笔', time: '2024-01-18 16:45' },
  { id: 't5', type: 'earn' as const, amount: 30, reason: '被推荐注册奖励', time: '2024-01-19 11:00' },
  { id: 't6', type: 'earn' as const, amount: 5, reason: '每日签到', time: '2024-01-20 08:30' },
];

interface PointsRule {
  id: string;
  name: string;
  points: number;
  description: string;
}

const defaultRules: PointsRule[] = [
  { id: 'register', name: '注册赠送', points: 100, description: '新用户注册成功赠送积分' },
  { id: 'referral', name: '推荐奖励', points: 50, description: '成功推荐好友注册奖励' },
  { id: 'referred', name: '被推荐奖励', points: 30, description: '通过推荐码注册奖励' },
  { id: 'firstOrder', name: '首单奖励', points: 100, description: '首次下单奖励积分' },
  { id: 'dailyCheckIn', name: '每日签到', points: 5, description: '每日签到获得积分' },
];

function AdminPointsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<typeof mockUserPoints[0] | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [adjustAmount, setAdjustAmount] = useState(0);
  const [adjustReason, setAdjustReason] = useState('');
  const [adjustType, setAdjustType] = useState<'add' | 'subtract'>('add');
  const [rules, setRules] = useState<PointsRule[]>(defaultRules);

  const filteredUsers = mockUserPoints.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPoints = mockUserPoints.reduce((sum, u) => sum + u.currentPoints, 0);
  const totalEarned = mockUserPoints.reduce((sum, u) => sum + u.totalEarned, 0);
  const totalSpent = mockUserPoints.reduce((sum, u) => sum + u.totalSpent, 0);

  const handleViewDetail = (user: typeof mockUserPoints[0]) => {
    setSelectedUser(user);
    setShowDetailModal(true);
  };

  const handleOpenAdjust = (user: typeof mockUserPoints[0], type: 'add' | 'subtract') => {
    setSelectedUser(user);
    setAdjustType(type);
    setAdjustAmount(0);
    setAdjustReason('');
    setShowAdjustModal(true);
  };

  const handleAdjustPoints = () => {
    if (!selectedUser || adjustAmount <= 0 || !adjustReason.trim()) return;
    // 在实际应用中这里会调用API
    alert(`${adjustType === 'add' ? '增加' : '扣除'} ${selectedUser.name} ${adjustAmount} 积分，原因：${adjustReason}`);
    setShowAdjustModal(false);
    setSelectedUser(null);
  };

  const handleRuleChange = (ruleId: string, newPoints: number) => {
    setRules(rules.map(r => r.id === ruleId ? { ...r, points: Math.max(0, newPoints) } : r));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">积分管理</h1>
        <button
          onClick={() => setShowRulesModal(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
        >
          <Settings className="w-4 h-4" />
          <span>积分规则配置</span>
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">用户积分总额</p>
              <p className="text-3xl font-bold text-gray-800 mt-1">{totalPoints.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-sky-100 rounded-full flex items-center justify-center">
              <Coins className="w-6 h-6 text-sky-500" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">累计发放积分</p>
              <p className="text-3xl font-bold text-emerald-600 mt-1">{totalEarned.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-emerald-500" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">累计消费积分</p>
              <p className="text-3xl font-bold text-orange-600 mt-1">{totalSpent.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-orange-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="搜索用户名或邮箱..."
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
        />
      </div>

      {/* Users Points Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">用户</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">邮箱</th>
                <th className="text-center py-4 px-4 text-sm font-medium text-gray-500">当前积分</th>
                <th className="text-center py-4 px-4 text-sm font-medium text-gray-500">累计获得</th>
                <th className="text-center py-4 px-4 text-sm font-medium text-gray-500">累计消费</th>
                <th className="text-center py-4 px-4 text-sm font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center">
                        <span className="text-sky-600 font-medium">{user.name[0]}</span>
                      </div>
                      <span className="font-medium text-gray-800">{user.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-gray-600">{user.email}</td>
                  <td className="py-4 px-4 text-center">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-sky-100 text-sky-700">
                      <Coins className="w-3 h-3 mr-1" />
                      {user.currentPoints}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center text-emerald-600 font-medium">+{user.totalEarned}</td>
                  <td className="py-4 px-4 text-center text-orange-600 font-medium">-{user.totalSpent}</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center justify-center space-x-2">
                      <button
                        onClick={() => handleViewDetail(user)}
                        className="p-2 text-gray-500 hover:text-sky-500 hover:bg-sky-50 rounded-lg transition-colors"
                        title="查看明细"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleOpenAdjust(user, 'add')}
                        className="p-2 text-gray-500 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors"
                        title="增加积分"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleOpenAdjust(user, 'subtract')}
                        className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="扣除积分"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredUsers.length === 0 && (
          <div className="text-center py-12 text-gray-500">未找到匹配的用户</div>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-xl font-bold text-gray-800">积分明细</h2>
                <p className="text-sm text-gray-500 mt-1">{selectedUser.name} 的积分流水记录</p>
              </div>
              <button onClick={() => setShowDetailModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-500">当前积分</p>
                  <p className="text-2xl font-bold text-sky-600">{selectedUser.currentPoints}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-500">累计获得</p>
                  <p className="text-2xl font-bold text-emerald-600">+{selectedUser.totalEarned}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-500">累计消费</p>
                  <p className="text-2xl font-bold text-orange-600">-{selectedUser.totalSpent}</p>
                </div>
              </div>
              <h3 className="font-medium text-gray-800 mb-3">流水记录</h3>
              <div className="space-y-3">
                {mockTransactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${tx.type === 'earn' ? 'bg-emerald-100' : 'bg-orange-100'}`}>
                        {tx.type === 'earn' ? (
                          <TrendingUp className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-orange-500" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{tx.reason}</p>
                        <p className="text-xs text-gray-500">{tx.time}</p>
                      </div>
                    </div>
                    <span className={`font-bold ${tx.type === 'earn' ? 'text-emerald-600' : 'text-orange-600'}`}>
                      {tx.type === 'earn' ? '+' : '-'}{tx.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Adjust Modal */}
      {showAdjustModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800">
                {adjustType === 'add' ? '增加积分' : '扣除积分'}
              </h2>
              <button onClick={() => setShowAdjustModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500">用户</p>
                <p className="font-medium text-gray-800">{selectedUser.name}</p>
                <p className="text-sm text-gray-500 mt-1">当前积分：{selectedUser.currentPoints}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {adjustType === 'add' ? '增加' : '扣除'}数量
                </label>
                <input
                  type="number"
                  min="1"
                  value={adjustAmount || ''}
                  onChange={(e) => setAdjustAmount(parseInt(e.target.value) || 0)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                  placeholder="请输入积分数量"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">备注原因</label>
                <textarea
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                  rows={3}
                  placeholder="请输入调整原因..."
                />
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowAdjustModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleAdjustPoints}
                  disabled={adjustAmount <= 0 || !adjustReason.trim()}
                  className={`flex-1 px-4 py-3 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                    adjustType === 'add' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-red-500 hover:bg-red-600'
                  }`}
                >
                  确认{adjustType === 'add' ? '增加' : '扣除'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rules Modal */}
      {showRulesModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800">积分规则配置</h2>
              <button onClick={() => setShowRulesModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {rules.map((rule) => (
                <div key={rule.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{rule.name}</p>
                    <p className="text-sm text-gray-500">{rule.description}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleRuleChange(rule.id, rule.points - 10)}
                      className="w-8 h-8 flex items-center justify-center bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      value={rule.points}
                      onChange={(e) => handleRuleChange(rule.id, parseInt(e.target.value) || 0)}
                      className="w-20 px-2 py-1 text-center border border-gray-300 rounded-lg"
                    />
                    <button
                      onClick={() => handleRuleChange(rule.id, rule.points + 10)}
                      className="w-8 h-8 flex items-center justify-center bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowRulesModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    alert('积分规则已保存');
                    setShowRulesModal(false);
                  }}
                  className="flex-1 px-4 py-3 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
                >
                  保存配置
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPointsPage;
