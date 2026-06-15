import { useState } from 'react';
import { Gift, Plus, Edit2, Trash2, X, Search, Package, CheckCircle, Clock, Eye, BarChart3 } from 'lucide-react';
import { redeemGifts } from '../../data/mockData';
import type { RedeemGift } from '../../types';

// Mock 兑换记录
const mockRedemptions = [
  { id: 'r1', userName: '张三', giftName: '滤芯套装', points: 200, time: '2024-01-20 14:30', status: 'completed' as const },
  { id: 'r2', userName: '李四', giftName: '水质检测笔', points: 150, time: '2024-01-20 11:20', status: 'completed' as const },
  { id: 'r3', userName: '王五', giftName: '50元优惠券', points: 300, time: '2024-01-19 16:45', status: 'pending' as const },
  { id: 'r4', userName: '赵六', giftName: '净水壶', points: 250, time: '2024-01-19 09:15', status: 'completed' as const },
  { id: 'r5', userName: '钱七', giftName: '前置过滤器', points: 400, time: '2024-01-18 15:00', status: 'shipped' as const },
];

type RedemptionStatus = 'pending' | 'shipped' | 'completed';

function AdminRedeemPage() {
  const [gifts, setGifts] = useState<RedeemGift[]>(redeemGifts);
  const [redemptions] = useState(mockRedemptions);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [selectedGift, setSelectedGift] = useState<RedeemGift | null>(null);
  const [activeTab, setActiveTab] = useState<'gifts' | 'records'>('gifts');
  const [searchTerm, setSearchTerm] = useState('');

  // 表单状态
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    points: 100,
    stock: 10,
    image: '🎁',
  });

  const handleAddGift = () => {
    const newGift: RedeemGift = {
      id: `gift-${Date.now()}`,
      name: formData.name,
      description: formData.description,
      points: formData.points,
      stock: formData.stock,
      image: formData.image,
    };
    setGifts([...gifts, newGift]);
    setShowAddModal(false);
    resetForm();
  };

  const handleEditGift = () => {
    if (!selectedGift) return;
    setGifts(gifts.map(g => g.id === selectedGift.id ? { ...g, ...formData } : g));
    setShowEditModal(false);
    setSelectedGift(null);
    resetForm();
  };

  const handleDeleteGift = (id: string) => {
    if (confirm('确定要删除这个礼品吗？')) {
      setGifts(gifts.filter(g => g.id !== id));
    }
  };

  const openEditModal = (gift: RedeemGift) => {
    setSelectedGift(gift);
    setFormData({
      name: gift.name,
      description: gift.description,
      points: gift.points,
      stock: gift.stock,
      image: gift.image,
    });
    setShowEditModal(true);
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', points: 100, stock: 10, image: '🎁' });
  };

  const filteredRedemptions = redemptions.filter(r =>
    r.userName.includes(searchTerm) || r.giftName.includes(searchTerm)
  );

  const getStatusBadge = (status: RedemptionStatus) => {
    const configs = {
      pending: { bg: 'bg-amber-100', text: 'text-amber-700', label: '待处理' },
      shipped: { bg: 'bg-blue-100', text: 'text-blue-700', label: '已发货' },
      completed: { bg: 'bg-emerald-100', text: 'text-emerald-700', label: '已完成' },
    };
    const config = configs[status];
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const emojiOptions = ['🎁', '🔧', '💧', '🏷️', '⚡', '🛠️', '📦', '✨'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">礼品管理</h1>
        <button
          onClick={() => { resetForm(); setShowAddModal(true); }}
          className="flex items-center space-x-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>新增礼品</span>
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">礼品总数</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{gifts.length}</p>
            </div>
            <Gift className="w-8 h-8 text-sky-500" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">上架礼品</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">{gifts.filter(g => g.stock > 0).length}</p>
            </div>
            <Package className="w-8 h-8 text-emerald-500" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">兑换记录</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{redemptions.length}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">待处理</p>
              <p className="text-2xl font-bold text-amber-600 mt-1">{redemptions.filter(r => r.status === 'pending').length}</p>
            </div>
            <Clock className="w-8 h-8 text-amber-500" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm p-2">
        <div className="flex space-x-2">
          <button
            onClick={() => setActiveTab('gifts')}
            className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'gifts' ? 'bg-sky-500 text-white' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            礼品列表
          </button>
          <button
            onClick={() => setActiveTab('records')}
            className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'records' ? 'bg-sky-500 text-white' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            兑换记录
          </button>
        </div>
      </div>

      {activeTab === 'gifts' ? (
        /* Gifts Table */
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">礼品</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">描述</th>
                  <th className="text-center py-4 px-4 text-sm font-medium text-gray-500">所需积分</th>
                  <th className="text-center py-4 px-4 text-sm font-medium text-gray-500">库存</th>
                  <th className="text-center py-4 px-4 text-sm font-medium text-gray-500">状态</th>
                  <th className="text-center py-4 px-4 text-sm font-medium text-gray-500">操作</th>
                </tr>
              </thead>
              <tbody>
                {gifts.map((gift) => (
                  <tr key={gift.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-2xl">
                          {gift.image}
                        </div>
                        <span className="font-medium text-gray-800">{gift.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-gray-600 max-w-xs truncate">{gift.description}</td>
                    <td className="py-4 px-4 text-center">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-sky-100 text-sky-700">
                        {gift.points} 积分
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center font-medium">{gift.stock}</td>
                    <td className="py-4 px-4 text-center">
                      {gift.stock > 0 ? (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                          上架中
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
                          已下架
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => { setSelectedGift(gift); setShowPreviewModal(true); }}
                          className="p-2 text-gray-500 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors"
                          title="预览"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(gift)}
                          className="p-2 text-gray-500 hover:text-sky-500 hover:bg-sky-50 rounded-lg transition-colors"
                          title="编辑"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteGift(gift.id)}
                          className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="删除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Redemptions List */
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="搜索用户或礼品..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
            />
          </div>
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">用户</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">礼品</th>
                    <th className="text-center py-4 px-4 text-sm font-medium text-gray-500">消费积分</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">兑换时间</th>
                    <th className="text-center py-4 px-4 text-sm font-medium text-gray-500">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRedemptions.map((record) => (
                    <tr key={record.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-4 px-4 font-medium text-gray-800">{record.userName}</td>
                      <td className="py-4 px-4 text-gray-600">{record.giftName}</td>
                      <td className="py-4 px-4 text-center text-orange-600 font-medium">-{record.points}</td>
                      <td className="py-4 px-4 text-gray-500 text-sm">{record.time}</td>
                      <td className="py-4 px-4 text-center">{getStatusBadge(record.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800">新增礼品</h2>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">礼品名称</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  placeholder="请输入礼品名称"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">描述</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  rows={2}
                  placeholder="请输入礼品描述"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">所需积分</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.points}
                    onChange={(e) => setFormData({ ...formData, points: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">库存</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">图标</label>
                <div className="flex flex-wrap gap-2">
                  {emojiOptions.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => setFormData({ ...formData, image: emoji })}
                      className={`w-10 h-10 text-xl rounded-lg border-2 transition-colors ${
                        formData.image === emoji ? 'border-sky-500 bg-sky-50' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  onClick={handleAddGift}
                  disabled={!formData.name.trim()}
                  className="flex-1 px-4 py-3 bg-sky-500 text-white rounded-lg hover:bg-sky-600 disabled:opacity-50"
                >
                  添加
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedGift && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800">编辑礼品</h2>
              <button onClick={() => setShowEditModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">礼品名称</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">描述</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">所需积分</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.points}
                    onChange={(e) => setFormData({ ...formData, points: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">库存</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">图标</label>
                <div className="flex flex-wrap gap-2">
                  {emojiOptions.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => setFormData({ ...formData, image: emoji })}
                      className={`w-10 h-10 text-xl rounded-lg border-2 transition-colors ${
                        formData.image === emoji ? 'border-sky-500 bg-sky-50' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  onClick={handleEditGift}
                  className="flex-1 px-4 py-3 bg-sky-500 text-white rounded-lg hover:bg-sky-600"
                >
                  保存
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreviewModal && selectedGift && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800">礼品详情</h2>
              <button onClick={() => setShowPreviewModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6">
              <div className="flex flex-col items-center mb-6">
                <div className="w-24 h-24 bg-gradient-to-br from-sky-50 to-emerald-50 rounded-2xl flex items-center justify-center text-5xl mb-4">
                  {selectedGift.image}
                </div>
                <h3 className="text-xl font-bold text-gray-800">{selectedGift.name}</h3>
                <p className="text-gray-500 text-sm mt-1">{selectedGift.description}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 rounded-xl p-4 text-center">
                  <p className="text-sm text-gray-500 mb-1">所需积分</p>
                  <p className="text-2xl font-bold text-sky-600">{selectedGift.points}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4 text-center">
                  <p className="text-sm text-gray-500 mb-1">库存</p>
                  <p className="text-2xl font-bold text-gray-800">{selectedGift.stock}</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <BarChart3 className="w-5 h-5 text-gray-500" />
                  <span className="font-medium text-gray-700">兑换统计</span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">累计兑换</span>
                    <span className="font-medium text-gray-800">{redemptions.filter(r => r.giftName === selectedGift.name).length} 次</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">状态</span>
                    <span className={selectedGift.stock > 0 ? 'text-emerald-600' : 'text-gray-500'}>
                      {selectedGift.stock > 0 ? '上架中' : '已下架'}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowPreviewModal(false)}
                className="w-full mt-6 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminRedeemPage;
