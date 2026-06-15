import { useState } from 'react';
import { Filter, Eye, X, ChevronLeft, ChevronRight, MapPin, Phone, CreditCard, Package, Truck, Clock, User, AlertCircle } from 'lucide-react';
import { useAdminStore, type AdminOrder } from '../../stores/adminStore';
import { useOrderStore } from '../../stores/orderStore';

type OrderStatus = 'all' | 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled';

function AdminOrdersPage() {
  const { orders, updateOrderStatus } = useAdminStore();
  const { shipOrder, completeOrder } = useOrderStore();
  const [statusFilter, setStatusFilter] = useState<OrderStatus>('all');
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [confirmAction, setConfirmAction] = useState<{order: AdminOrder; action: 'ship' | 'complete'} | null>(null);
  const pageSize = 10;

  const statusFilters: { key: OrderStatus; label: string }[] = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待支付' },
    { key: 'paid', label: '已支付' },
    { key: 'shipped', label: '已发货' },
    { key: 'completed', label: '已完成' },
    { key: 'cancelled', label: '已取消' }
  ];

  const filteredOrders = orders.filter(
    (order) => statusFilter === 'all' || order.status === statusFilter
  );

  const totalPages = Math.ceil(filteredOrders.length / pageSize);
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      paid: 'bg-blue-100 text-blue-700',
      shipped: 'bg-purple-100 text-purple-700',
      completed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700'
    };
    const labels: Record<string, string> = {
      pending: '待支付',
      paid: '已支付',
      shipped: '已发货',
      completed: '已完成',
      cancelled: '已取消'
    };
    return (
      <span className={`px-2 py-1 text-xs rounded-full ${styles[status] || 'bg-gray-100 text-gray-700'}`}>
        {labels[status] || status}
      </span>
    );
  };

  const getNextStatus = (currentStatus: AdminOrder['status']): AdminOrder['status'] | null => {
    const flow: Record<string, AdminOrder['status']> = {
      pending: 'paid',
      paid: 'shipped',
      shipped: 'completed'
    };
    return flow[currentStatus] || null;
  };

  const getActionLabel = (status: AdminOrder['status']): string => {
    const labels: Record<string, string> = {
      pending: '确认支付',
      paid: '确认发货',
      shipped: '确认完成'
    };
    return labels[status] || '';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">订单管理</h1>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <span>共 {filteredOrders.length} 条订单</span>
        </div>
      </div>

      {/* Status Filters */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2">
        <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
        {statusFilters.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => {
              setStatusFilter(key);
              setCurrentPage(1);
            }}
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

      {/* Orders Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">订单号</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">用户</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">商品</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">数量</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">金额</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">状态</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">时间</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {paginatedOrders.map((order) => {
                const nextStatus = getNextStatus(order.status);
                return (
                  <tr key={order.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="py-4 px-4 text-sm text-gray-600">{order.orderNo}</td>
                    <td className="py-4 px-4">
                      <div>
                        <p className="text-sm text-gray-800">{order.userName}</p>
                        <p className="text-xs text-gray-400">{order.userPhone}</p>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">{order.productName}</td>
                    <td className="py-4 px-4 text-sm text-gray-600">{order.quantity}</td>
                    <td className="py-4 px-4 text-sm font-medium text-gray-800">¥{order.amount}</td>
                    <td className="py-4 px-4">{getStatusBadge(order.status)}</td>
                    <td className="py-4 px-4 text-sm text-gray-500">
                      {order.createdAt.toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="p-1.5 text-gray-400 hover:text-sky-500 hover:bg-sky-50 rounded-lg transition-colors"
                          title="查看详情"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {order.status === 'paid' && (
                          <button
                            onClick={() => setConfirmAction({ order, action: 'ship' })}
                            className="px-2 py-1 text-xs text-sky-500 hover:bg-sky-50 rounded-lg transition-colors"
                          >
                            确认发货
                          </button>
                        )}
                        {order.status === 'shipped' && (
                          <button
                            onClick={() => setConfirmAction({ order, action: 'complete' })}
                            className="px-2 py-1 text-xs text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors"
                          >
                            确认完成
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t">
            <p className="text-sm text-gray-500">
              第 {(currentPage - 1) * pageSize + 1}-{Math.min(currentPage * pageSize, filteredOrders.length)} 条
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
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white flex items-center justify-between px-6 py-4 border-b">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">订单详情</h2>
                <p className="text-sm text-gray-500">{selectedOrder.orderNo}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Status */}
              <div className="flex items-center justify-between">
                <span className="text-gray-500">订单状态</span>
                {getStatusBadge(selectedOrder.status)}
              </div>

              {/* Product Info */}
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <Package className="w-4 h-4 text-gray-500" />
                  <span className="font-medium text-gray-700">商品信息</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                    <Package className="w-8 h-8 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{selectedOrder.productName}</p>
                    <p className="text-sm text-gray-500">数量：{selectedOrder.quantity}</p>
                  </div>
                  <p className="font-semibold text-gray-800">¥{selectedOrder.amount}</p>
                </div>
              </div>

              {/* Amount Details */}
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <CreditCard className="w-4 h-4 text-gray-500" />
                  <span className="font-medium text-gray-700">金额明细</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">商品金额</span>
                    <span className="text-gray-800">¥{selectedOrder.amount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">运费</span>
                    <span className="text-gray-800">¥0.00</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-200">
                    <span className="font-medium text-gray-700">订单总额</span>
                    <span className="font-bold text-lg text-sky-600">¥{selectedOrder.amount}</span>
                  </div>
                </div>
              </div>

              {/* User Info */}
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <User className="w-4 h-4 text-gray-500" />
                  <span className="font-medium text-gray-700">用户信息</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-800">{selectedOrder.userName}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-800">{selectedOrder.userPhone}</span>
                  </div>
                </div>
              </div>

              {/* Address */}
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  <span className="font-medium text-gray-700">收货地址</span>
                </div>
                <p className="text-sm text-gray-800">{selectedOrder.address}</p>
              </div>

              {/* Logistics */}
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <Truck className="w-4 h-4 text-gray-500" />
                  <span className="font-medium text-gray-700">物流信息</span>
                </div>
                <div className="space-y-2 text-sm">
                  {selectedOrder.status === 'pending' && (
                    <p className="text-yellow-600">等待付款</p>
                  )}
                  {selectedOrder.status === 'paid' && (
                    <p className="text-blue-600">等待发货</p>
                  )}
                  {selectedOrder.status === 'shipped' && (
                    <div>
                      <p className="text-green-600">已发货</p>
                      <p className="text-gray-500 text-xs mt-1">快递单号：SF1234567890</p>
                    </div>
                  )}
                  {selectedOrder.status === 'completed' && (
                    <p className="text-green-600">已签收</p>
                  )}
                  {selectedOrder.status === 'cancelled' && (
                    <p className="text-red-600">订单已取消</p>
                  )}
                </div>
              </div>

              {/* Time Info */}
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="font-medium text-gray-700">时间信息</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">下单时间</span>
                    <span className="text-gray-800">{selectedOrder.createdAt.toLocaleString()}</span>
                  </div>
                  {selectedOrder.status !== 'pending' && selectedOrder.status !== 'cancelled' && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">支付时间</span>
                      <span className="text-gray-800">
                        {new Date(selectedOrder.createdAt.getTime() + 5 * 60000).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              {getNextStatus(selectedOrder.status) && (
                <div className="flex space-x-3">
                  {selectedOrder.status === 'pending' && (
                    <button
                      onClick={() => {
                        updateOrderStatus(selectedOrder.id, 'cancelled');
                        setSelectedOrder(null);
                      }}
                      className="flex-1 px-4 py-3 border border-red-300 text-red-600 rounded-lg hover:bg-red-50"
                    >
                      取消订单
                    </button>
                  )}
                  <button
                    onClick={() => {
                      const nextStatus = getNextStatus(selectedOrder.status);
                      if (nextStatus) {
                        updateOrderStatus(selectedOrder.id, nextStatus);
                        setSelectedOrder({ ...selectedOrder, status: nextStatus });
                      }
                    }}
                    className="flex-1 px-4 py-3 bg-sky-500 text-white rounded-lg hover:bg-sky-600"
                  >
                    {getActionLabel(selectedOrder.status)}
                  </button>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-white px-6 py-4 border-t">
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-full py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* 确认操作弹窗 */}
      {confirmAction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">
              {confirmAction.action === 'ship' ? '确认发货' : '确认完成'}
            </h3>
            <p className="text-gray-600 mb-6">
              {confirmAction.action === 'ship' 
                ? '确定要将此订单标记为已发货吗？'
                : '确定要将此订单标记为已完成吗？'}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmAction(null)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={() => {
                  if (confirmAction.action === 'ship') {
                    shipOrder(confirmAction.order.id);
                    updateOrderStatus(confirmAction.order.id, 'shipped');
                  } else {
                    completeOrder(confirmAction.order.id);
                    updateOrderStatus(confirmAction.order.id, 'completed');
                  }
                  setConfirmAction(null);
                }}
                className="flex-1 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600"
              >
                确认
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOrdersPage;
