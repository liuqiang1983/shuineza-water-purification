import { useState } from 'react';
import { Search, User, Phone, Mail, Calendar, ChevronLeft, ChevronRight, Edit, Eye, ToggleLeft, ToggleRight, X, Save, ShoppingBag, Coins, Award } from 'lucide-react';
import { useAdminStore, type AdminUserItem } from '../../stores/adminStore';

function AdminUsersPage() {
  const { users, updateUser, orders } = useAdminStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [editingUser, setEditingUser] = useState<AdminUserItem | null>(null);
  const [viewingUser, setViewingUser] = useState<AdminUserItem | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    phone: '',
    email: ''
  });
  const pageSize = 10;

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone.includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredUsers.length / pageSize);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleEdit = (user: AdminUserItem) => {
    setEditingUser(user);
    setEditFormData({
      name: user.name,
      phone: user.phone,
      email: user.email
    });
  };

  const handleSaveEdit = () => {
    if (editingUser) {
      updateUser(editingUser.id, editFormData);
      setEditingUser(null);
    }
  };

  const handleToggleStatus = (user: AdminUserItem) => {
    const newStatus: 'active' | 'inactive' = user.status === 'active' ? 'inactive' : 'active';
    updateUser(user.id, { status: newStatus });
  };

  // 获取用户最近订单
  const getUserRecentOrders = (userId: string) => {
    return orders
      .filter(order => order.userId === userId)
      .slice(0, 3);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">用户管理</h1>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <User className="w-4 h-4" />
          <span>共 {filteredUsers.length} 位用户</span>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="搜索用户名、手机号或邮箱..."
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
        />
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">用户</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">联系方式</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">订单数</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">消费金额</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">注册时间</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">状态</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.map((user) => (
                <tr 
                  key={user.id} 
                  className="border-b last:border-0 hover:bg-gray-50 cursor-pointer"
                  onClick={() => setViewingUser(user)}
                >
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-3">
                      <img
                        src={user.avatar}
                        alt={user.name}
                        loading="lazy"
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-medium text-gray-800">{user.name}</p>
                        <p className="text-xs text-gray-400">ID: {user.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-1 text-sm text-gray-600">
                        <Phone className="w-3 h-3" />
                        <span>{user.phone}</span>
                      </div>
                      <div className="flex items-center space-x-1 text-sm text-gray-600">
                        <Mail className="w-3 h-3" />
                        <span>{user.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-gray-800">{user.orderCount} 单</td>
                  <td className="py-4 px-4 font-medium text-gray-800">¥{user.totalSpent.toLocaleString()}</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <Calendar className="w-3 h-3" />
                      <span>{user.registeredAt.toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        user.status === 'active'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {user.status === 'active' ? '正常' : '已禁用'}
                    </span>
                  </td>
                  <td className="py-4 px-4" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setViewingUser(user)}
                        className="p-2 text-gray-400 hover:text-sky-500 hover:bg-sky-50 rounded-lg transition-colors"
                        title="查看详情"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(user)}
                        className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                        title="编辑"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(user)}
                        className={`p-2 rounded-lg transition-colors ${
                          user.status === 'active'
                            ? 'text-green-500 hover:bg-green-50'
                            : 'text-gray-400 hover:bg-gray-100'
                        }`}
                        title={user.status === 'active' ? '点击禁用' : '点击启用'}
                      >
                        {user.status === 'active' ? (
                          <ToggleRight className="w-5 h-5" />
                        ) : (
                          <ToggleLeft className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t">
            <p className="text-sm text-gray-500">
              第 {(currentPage - 1) * pageSize + 1}-{Math.min(currentPage * pageSize, filteredUsers.length)} 位
            </p>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-sm text-gray-600">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {paginatedUsers.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            未找到匹配的用户
          </div>
        )}
      </div>

      {/* 查看详情弹窗 */}
      {viewingUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">用户详情</h2>
              <button
                onClick={() => setViewingUser(null)}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* 用户基本信息 */}
              <div className="flex items-center space-x-4">
                <img
                  src={viewingUser.avatar}
                  alt={viewingUser.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
                <div>
                  <h3 className="text-xl font-semibold text-gray-800">{viewingUser.name}</h3>
                  <p className="text-sm text-gray-500">ID: {viewingUser.id}</p>
                  <span className={`inline-block mt-1 px-2 py-0.5 text-xs rounded-full ${
                    viewingUser.status === 'active'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-500'
                  }`}>
                    {viewingUser.status === 'active' ? '正常' : '已禁用'}
                  </span>
                </div>
              </div>

              {/* 统计卡片 */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-sky-50 rounded-xl p-4 text-center">
                  <ShoppingBag className="w-6 h-6 text-sky-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-sky-700">{viewingUser.orderCount}</p>
                  <p className="text-xs text-sky-600">订单数</p>
                </div>
                <div className="bg-emerald-50 rounded-xl p-4 text-center">
                  <Coins className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-emerald-700">{viewingUser.points || 100}</p>
                  <p className="text-xs text-emerald-600">积分余额</p>
                </div>
                <div className="bg-amber-50 rounded-xl p-4 text-center">
                  <Award className="w-6 h-6 text-amber-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-amber-700">¥{viewingUser.totalSpent.toLocaleString()}</p>
                  <p className="text-xs text-amber-600">消费金额</p>
                </div>
              </div>

              {/* 详细信息 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-500 mb-1">手机号</p>
                  <p className="font-medium text-gray-800">{viewingUser.phone}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-500 mb-1">邮箱</p>
                  <p className="font-medium text-gray-800">{viewingUser.email}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-500 mb-1">注册时间</p>
                  <p className="font-medium text-gray-800">{viewingUser.registeredAt.toLocaleDateString()}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-500 mb-1">推荐码</p>
                  <p className="font-medium text-gray-800">{viewingUser.referralCode || 'X8K2MP'}</p>
                </div>
              </div>

              {/* 最近订单 */}
              <div>
                <h4 className="font-medium text-gray-800 mb-3 flex items-center space-x-2">
                  <ShoppingBag className="w-4 h-4" />
                  <span>最近订单</span>
                </h4>
                <div className="space-y-2">
                  {getUserRecentOrders(viewingUser.id).length > 0 ? (
                    getUserRecentOrders(viewingUser.id).map((order) => (
                      <div key={order.id} className="bg-gray-50 rounded-lg p-3 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-800">{order.orderNo}</p>
                          <p className="text-xs text-gray-500">{order.items.length} 件商品</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-800">¥{order.totalAmount}</p>
                          <p className={`text-xs ${
                            order.status === 'completed' ? 'text-green-600' :
                            order.status === 'paid' ? 'text-blue-600' :
                            order.status === 'shipped' ? 'text-purple-600' :
                            'text-gray-500'
                          }`}>
                            {order.status === 'completed' ? '已完成' :
                             order.status === 'paid' ? '已支付' :
                             order.status === 'shipped' ? '已发货' :
                             order.status === 'cancelled' ? '已取消' : '待支付'}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500 text-center py-4">暂无订单记录</p>
                  )}
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex justify-end space-x-3">
              <button
                onClick={() => setViewingUser(null)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                关闭
              </button>
              <button
                onClick={() => {
                  setViewingUser(null);
                  handleEdit(viewingUser);
                }}
                className="flex items-center space-x-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
              >
                <Edit className="w-4 h-4" />
                <span>编辑</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 编辑弹窗 */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="border-b px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">编辑用户</h2>
              <button
                onClick={() => setEditingUser(null)}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">姓名</label>
                <input
                  type="text"
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">手机号</label>
                <input
                  type="tel"
                  value={editFormData.phone}
                  onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
                <input
                  type="email"
                  value={editFormData.email}
                  onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                />
              </div>
            </div>

            <div className="border-t px-6 py-4 flex justify-end space-x-3">
              <button
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSaveEdit}
                className="flex items-center space-x-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>保存</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUsersPage;
