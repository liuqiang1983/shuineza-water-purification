import React, { memo } from 'react';
import { ChevronRight, Package, Truck, CheckCircle, XCircle, Clock } from 'lucide-react';
import type { Order } from '../types';

interface OrderCardProps {
  order: Order;
  onClick?: () => void;
  showDetails?: boolean;
}

// 订单状态配置
const statusConfig: Record<Order['status'], { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
  pending: {
    label: '待支付',
    color: 'text-gray-600',
    bgColor: 'bg-gray-100',
    icon: <Clock size={16} />,
  },
  paid: {
    label: '已支付',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    icon: <Package size={16} />,
  },
  shipped: {
    label: '已发货',
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    icon: <Truck size={16} />,
  },
  completed: {
    label: '已完成',
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    icon: <CheckCircle size={16} />,
  },
  cancelled: {
    label: '已取消',
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    icon: <XCircle size={16} />,
  },
};

// 内部组件
const OrderCardInner: React.FC<OrderCardProps> = ({ order, onClick, showDetails = false }) => {
  const status = statusConfig[order.status];
  const createdAt = new Date(order.createdAt);

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl shadow-sm p-4 ${onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}`}
    >
      {/* 订单头部 */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">订单号:</span>
          <span className="text-sm font-mono text-gray-700">{order.orderNo}</span>
        </div>
        <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${status.bgColor}`}>
          <span className={status.color}>{status.icon}</span>
          <span className={`text-sm font-medium ${status.color}`}>{status.label}</span>
        </div>
      </div>

      {/* 商品列表 */}
      <div className="space-y-2 mb-3">
        {order.items.slice(0, showDetails ? undefined : 2).map((item, index) => (
          <div key={index} className="flex items-center gap-3">
            <img
              src={item.productImage}
              alt={item.productName}
              loading="lazy"
              className="w-16 h-16 rounded-lg object-cover bg-gray-100"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{item.productName}</p>
              <div className="flex items-center justify-between mt-1">
                <span className="text-sm text-gray-500">x{item.quantity}</span>
                <span className="text-sm font-medium text-red-500">¥{item.price}</span>
              </div>
            </div>
          </div>
        ))}
        {!showDetails && order.items.length > 2 && (
          <p className="text-xs text-gray-400 text-center">共 {order.items.length} 件商品</p>
        )}
      </div>

      {/* 订单底部 */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="text-xs text-gray-500">
          {createdAt.toLocaleDateString()} {createdAt.toLocaleTimeString()}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">合计:</span>
          <span className="text-lg font-bold text-red-500">¥{order.totalAmount.toFixed(2)}</span>
          {onClick && <ChevronRight size={16} className="text-gray-400" />}
        </div>
      </div>

      {/* 详细信息 */}
      {showDetails && (
        <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
          {order.address && (
            <div className="text-sm">
              <span className="text-gray-500">收货地址: </span>
              <span className="text-gray-700">{order.address}</span>
            </div>
          )}
          {order.contactName && (
            <div className="text-sm">
              <span className="text-gray-500">收货人: </span>
              <span className="text-gray-700">{order.contactName}</span>
              {order.contactPhone && (
                <span className="text-gray-700 ml-2">{order.contactPhone}</span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// 使用React.memo优化，避免不必要的重渲染
const OrderCard = memo(OrderCardInner);

export default OrderCard;
