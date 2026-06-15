import { useState } from 'react';
import { Filter, Phone, MapPin, Calendar, Edit, Trash2, Eye, X, Save, Clock, User } from 'lucide-react';
import { useAdminStore, type AdminServiceBooking } from '../../stores/adminStore';

type ServiceStatus = 'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled';

function AdminServicesPage() {
  const { serviceBookings, updateServiceStatus, updateBooking, deleteBooking } = useAdminStore();
  const [statusFilter, setStatusFilter] = useState<ServiceStatus>('all');
  const [editingBooking, setEditingBooking] = useState<AdminServiceBooking | null>(null);
  const [deletingBooking, setDeletingBooking] = useState<AdminServiceBooking | null>(null);
  const [viewingBooking, setViewingBooking] = useState<AdminServiceBooking | null>(null);
  const [editFormData, setEditFormData] = useState({
    scheduledDate: '',
    scheduledTime: '',
    address: '',
    remark: ''
  });

  const statusFilters: { key: ServiceStatus; label: string }[] = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待确认' },
    { key: 'confirmed', label: '已确认' },
    { key: 'completed', label: '已完成' },
    { key: 'cancelled', label: '已取消' }
  ];

  const filteredBookings = serviceBookings.filter(
    (booking) => statusFilter === 'all' || booking.status === statusFilter
  );

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      confirmed: 'bg-blue-100 text-blue-700',
      completed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700'
    };
    const labels: Record<string, string> = {
      pending: '待确认',
      confirmed: '已确认',
      completed: '已完成',
      cancelled: '已取消'
    };
    return (
      <span className={`px-2 py-1 text-xs rounded-full ${styles[status] || 'bg-gray-100 text-gray-700'}`}>
        {labels[status] || status}
      </span>
    );
  };

  const handleStatusChange = (bookingId: string, newStatus: AdminServiceBooking['status']) => {
    updateServiceStatus(bookingId, newStatus);
  };

  const handleEdit = (booking: AdminServiceBooking) => {
    setEditingBooking(booking);
    setEditFormData({
      scheduledDate: booking.scheduledDate,
      scheduledTime: booking.scheduledTime,
      address: booking.address,
      remark: booking.remark || ''
    });
  };

  const handleSaveEdit = () => {
    if (editingBooking) {
      updateBooking(editingBooking.id, editFormData);
      setEditingBooking(null);
    }
  };

  const handleDelete = () => {
    if (deletingBooking) {
      deleteBooking(deletingBooking.id);
      setDeletingBooking(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">服务预约管理</h1>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <span>共 {filteredBookings.length} 条预约</span>
        </div>
      </div>

      {/* Status Filters */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2">
        <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
        {statusFilters.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setStatusFilter(key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              statusFilter === key
                ? 'bg-sky-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {filteredBookings.map((booking) => {
          return (
            <div 
              key={booking.id} 
              className="bg-white rounded-xl shadow-sm p-4 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setViewingBooking(booking)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="font-semibold text-gray-800">{booking.serviceName}</h3>
                    {getStatusBadge(booking.status)}
                  </div>
                  <div className="space-y-1 text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                      <User className="w-3 h-3" />
                      <span className="font-medium text-gray-700">{booking.userName}</span>
                      <Phone className="w-3 h-3 ml-2" />
                      <span>{booking.userPhone}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-3 h-3" />
                      <span>{booking.scheduledDate} {booking.scheduledTime}</span>
                    </div>
                    <div className="flex items-start space-x-2">
                      <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-1">{booking.address}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col space-y-2 ml-4" onClick={(e) => e.stopPropagation()}>
                  {/* Status Actions */}
                  {booking.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleStatusChange(booking.id, 'confirmed')}
                        className="px-3 py-1.5 text-sm text-white bg-sky-500 rounded-lg hover:bg-sky-600 transition-colors"
                      >
                        确认预约
                      </button>
                      <button
                        onClick={() => handleStatusChange(booking.id, 'cancelled')}
                        className="px-3 py-1.5 text-sm text-red-500 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                      >
                        取消
                      </button>
                    </>
                  )}
                  {booking.status === 'confirmed' && (
                    <>
                      <button
                        onClick={() => handleStatusChange(booking.id, 'completed')}
                        className="px-3 py-1.5 text-sm text-white bg-emerald-500 rounded-lg hover:bg-emerald-600 transition-colors"
                      >
                        完成服务
                      </button>
                      <button
                        onClick={() => handleStatusChange(booking.id, 'cancelled')}
                        className="px-3 py-1.5 text-sm text-red-500 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                      >
                        取消
                      </button>
                    </>
                  )}
                  {(booking.status === 'completed' || booking.status === 'cancelled') && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(booking)}
                        className="flex items-center space-x-1 px-3 py-1.5 text-sm text-sky-500 bg-sky-50 rounded-lg hover:bg-sky-100 transition-colors"
                      >
                        <Edit className="w-3 h-3" />
                        <span>编辑</span>
                      </button>
                      <button
                        onClick={() => setDeletingBooking(booking)}
                        className="flex items-center space-x-1 px-3 py-1.5 text-sm text-red-500 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>删除</span>
                      </button>
                    </div>
                  )}
                  
                  {/* View/Edit/Delete buttons for active bookings */}
                  {(booking.status === 'pending' || booking.status === 'confirmed') && (
                    <div className="flex space-x-2 pt-2 border-t">
                      <button
                        onClick={() => setViewingBooking(booking)}
                        className="flex items-center space-x-1 px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 rounded transition-colors"
                        title="查看详情"
                      >
                        <Eye className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleEdit(booking)}
                        className="flex items-center space-x-1 px-2 py-1 text-xs text-sky-500 hover:bg-sky-50 rounded transition-colors"
                        title="编辑"
                      >
                        <Edit className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => setDeletingBooking(booking)}
                        className="flex items-center space-x-1 px-2 py-1 text-xs text-red-500 hover:bg-red-50 rounded transition-colors"
                        title="删除"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {booking.remark && (
                <div className="mt-3 pt-3 border-t">
                  <p className="text-sm text-gray-500">
                    <span className="font-medium">备注：</span>
                    {booking.remark}
                  </p>
                </div>
              )}
            </div>
          );
        })}

        {filteredBookings.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <p className="text-gray-500">暂无预约记录</p>
          </div>
        )}
      </div>

      {/* 查看详情弹窗 */}
      {viewingBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">预约详情</h2>
              <button
                onClick={() => setViewingBooking(null)}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* 服务信息 */}
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-800">{viewingBooking.serviceName}</h3>
                {getStatusBadge(viewingBooking.status)}
              </div>

              {/* 用户信息 */}
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <h4 className="font-medium text-gray-700 flex items-center space-x-2">
                  <User className="w-4 h-4" />
                  <span>用户信息</span>
                </h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">姓名</p>
                    <p className="font-medium text-gray-800">{viewingBooking.userName}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">联系电话</p>
                    <p className="font-medium text-gray-800">{viewingBooking.userPhone}</p>
                  </div>
                </div>
              </div>

              {/* 预约时间 */}
              <div className="bg-sky-50 rounded-xl p-4 space-y-3">
                <h4 className="font-medium text-sky-700 flex items-center space-x-2">
                  <Clock className="w-4 h-4" />
                  <span>预约时间</span>
                </h4>
                <p className="text-lg font-semibold text-sky-800">
                  {viewingBooking.scheduledDate} {viewingBooking.scheduledTime}
                </p>
              </div>

              {/* 服务地址 */}
              <div className="bg-emerald-50 rounded-xl p-4 space-y-3">
                <h4 className="font-medium text-emerald-700 flex items-center space-x-2">
                  <MapPin className="w-4 h-4" />
                  <span>服务地址</span>
                </h4>
                <p className="text-gray-700">{viewingBooking.address}</p>
              </div>

              {/* 备注 */}
              {viewingBooking.remark && (
                <div className="bg-yellow-50 rounded-xl p-4 space-y-2">
                  <h4 className="font-medium text-yellow-700">备注</h4>
                  <p className="text-gray-700">{viewingBooking.remark}</p>
                </div>
              )}

              {/* 状态历史 */}
              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-700 mb-3">状态记录</h4>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 text-sm">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-gray-500">创建时间：{viewingBooking.createdAt instanceof Date ? viewingBooking.createdAt.toLocaleString() : (viewingBooking.createdAt || '2024-01-15 10:30')}</span>
                  </div>
                  {viewingBooking.status !== 'pending' && (
                    <div className="flex items-center space-x-3 text-sm">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-gray-500">状态更新：{viewingBooking.status}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex justify-end space-x-3">
              <button
                onClick={() => setViewingBooking(null)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                关闭
              </button>
              <button
                onClick={() => {
                  setViewingBooking(null);
                  handleEdit(viewingBooking);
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
      {editingBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="border-b px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">编辑预约</h2>
              <button
                onClick={() => setEditingBooking(null)}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">预约日期</label>
                <input
                  type="date"
                  value={editFormData.scheduledDate}
                  onChange={(e) => setEditFormData({ ...editFormData, scheduledDate: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">预约时间</label>
                <input
                  type="time"
                  value={editFormData.scheduledTime}
                  onChange={(e) => setEditFormData({ ...editFormData, scheduledTime: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">服务地址</label>
                <textarea
                  value={editFormData.address}
                  onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">备注</label>
                <textarea
                  value={editFormData.remark}
                  onChange={(e) => setEditFormData({ ...editFormData, remark: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                  placeholder="可选"
                />
              </div>
            </div>

            <div className="border-t px-6 py-4 flex justify-end space-x-3">
              <button
                onClick={() => setEditingBooking(null)}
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

      {/* 删除确认弹窗 */}
      {deletingBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">确认删除</h3>
                <p className="text-sm text-gray-500">此操作不可撤销</p>
              </div>
            </div>

            <p className="text-gray-600 mb-6">
              确定要删除预约 <span className="font-medium text-gray-800">「{deletingBooking.serviceName}」</span> 吗？
            </p>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setDeletingBooking(null)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminServicesPage;
