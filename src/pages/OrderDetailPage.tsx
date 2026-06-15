import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Package, 
  Truck, 
  CheckCircle, 
  XCircle, 
  Clock, 
  MapPin, 
  User, 
  Phone,
  CreditCard,
  Copy,
  Home,
  ShoppingBag,
  Loader2
} from 'lucide-react';
import { useOrderStore } from '../stores/orderStore';
import { useUserStore } from '../stores/userStore';
import type { Order } from '../types';

// 订单状态配置
const statusConfig: Record<Order['status'], { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
  pending: {
    label: '待支付',
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    icon: <Clock size={24} />,
  },
  paid: {
    label: '已支付',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    icon: <Package size={24} />,
  },
  shipped: {
    label: '已发货',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    icon: <Truck size={24} />,
  },
  completed: {
    label: '已完成',
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    icon: <CheckCircle size={24} />,
  },
  cancelled: {
    label: '已取消',
    color: 'text-gray-500',
    bgColor: 'bg-gray-50',
    icon: <XCircle size={24} />,
  },
};

const OrderDetailPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const currentUser = useUserStore(state => state.currentUser);
  const getOrderById = useOrderStore(state => state.getOrderById);
  const updateOrderStatus = useOrderStore(state => state.updateOrderStatus);
  
  const [order, setOrder] = useState<Order | null>(null);
  const [copied, setCopied] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [countdown, setCountdown] = useState({ minutes: 15, seconds: 0 });
  const [countdownExpired, setCountdownExpired] = useState(false);

  useEffect(() => {
    if (orderId) {
      const foundOrder = getOrderById(orderId);
      setOrder(foundOrder || null);
    }
  }, [orderId, getOrderById]);

  // 15分钟支付倒计时
  useEffect(() => {
    if (!order || order.status !== 'pending') return;
    
    const calculateRemaining = useCallback(() => {
      const createdAt = typeof order.createdAt === 'number' ? order.createdAt : Date.now();
      const expireTime = createdAt + 15 * 60 * 1000; // 15分钟后
      const now = Date.now();
      const remaining = expireTime - now;
      
      if (remaining <= 0) {
        setCountdownExpired(true);
        setCountdown({ minutes: 0, seconds: 0 });
        return;
      }
      
      const minutes = Math.floor(remaining / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);
      setCountdown({ minutes, seconds });
    }, [order]);

    calculateRemaining();
    const timer = setInterval(calculateRemaining, 1000);
    return () => clearInterval(timer);
  }, [order]);

  // 权限检查
  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  const handleCopyOrderNo = () => {
    if (order) {
      navigator.clipboard.writeText(order.orderNo);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePay = async () => {
    if (!order || order.status !== 'pending' || isPaying) return;
    
    setIsPaying(true);
    // 模拟1.5秒支付
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const payOrder = useOrderStore.getState().payOrder;
    payOrder(order.id);
    setOrder({ ...order, status: 'paid', paidAt: Date.now() });
    setIsPaying(false);
  };

  const handleCancel = () => {
    if (order && order.status === 'pending') {
      const updateOrderStatus = useOrderStore.getState().updateOrderStatus;
      updateOrderStatus(order.id, 'cancelled');
      setOrder({ ...order, status: 'cancelled' });
    }
  };

  const handleConfirmReceive = () => {
    if (order && order.status === 'shipped') {
      const completeOrder = useOrderStore.getState().completeOrder;
      completeOrder(order.id);
      setOrder({ ...order, status: 'completed', completedAt: Date.now() });
    }
  };

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500">订单不存在</p>
          <Link to="/" className="text-sky-500 hover:text-sky-600 mt-2 inline-block">
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  const status = statusConfig[order.status];
  const createdAt = new Date(order.createdAt);

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="text-gray-600 hover:text-gray-900">
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-lg font-bold text-gray-900">订单详情</h1>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-4 space-y-4">
        {/* 订单状态进度条 */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between relative">
            {/* 进度条连接线 */}
            <div className="absolute top-5 left-10 right-10 h-0.5 bg-gray-200">
              <div 
                className="h-full transition-all duration-500"
                style={{ 
                  width: order.status === 'pending' ? '0%' : 
                         order.status === 'paid' ? '33%' : 
                         order.status === 'shipped' ? '66%' : '100%',
                  backgroundColor: order.status === 'shipped' ? '#f97316' : 
                                  order.status === 'completed' ? '#10b981' : '#0ea5e9'
                }}
              />
            </div>
            
            {/* 节点：待支付 - pending灰色(当前时蓝色脉冲) */}
            <div className="relative z-10 flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                order.status === 'pending' 
                  ? 'bg-sky-500 text-white animate-pulse' // 当前状态蓝色+脉冲动画
                  : ['paid', 'shipped', 'completed'].includes(order.status)
                    ? 'bg-gray-400 text-white' // 已完成灰色
                    : 'bg-gray-200 text-gray-400' // 未到达灰色
              }`}>
                <Clock size={18} />
              </div>
              <span className={`text-xs mt-2 ${
                order.status === 'pending' ? 'text-sky-500 font-medium' : 'text-gray-500'
              }`}>待支付</span>
            </div>
            
            {/* 节点：已支付 - paid蓝色(当前时蓝色脉冲) */}
            <div className="relative z-10 flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                order.status === 'paid' 
                  ? 'bg-sky-500 text-white animate-pulse' // 当前状态蓝色+脉冲动画
                  : ['shipped', 'completed'].includes(order.status)
                    ? 'bg-sky-400 text-white' // 已完成浅蓝色
                    : 'bg-gray-200 text-gray-400' // 未到达灰色
              }`}>
                <Package size={18} />
              </div>
              <span className={`text-xs mt-2 ${
                order.status === 'paid' ? 'text-sky-500 font-medium' : 'text-gray-500'
              }`}>已支付</span>
            </div>
            
            {/* 节点：已发货 - shipped橙色(当前时橙色脉冲) */}
            <div className="relative z-10 flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                order.status === 'shipped' 
                  ? 'bg-orange-500 text-white animate-pulse' // 当前状态橙色+脉冲动画
                  : order.status === 'completed'
                    ? 'bg-orange-400 text-white' // 已完成浅橙色
                    : 'bg-gray-200 text-gray-400' // 未到达灰色
              }`}>
                <Truck size={18} />
              </div>
              <span className={`text-xs mt-2 ${
                order.status === 'shipped' ? 'text-orange-500 font-medium' : 'text-gray-500'
              }`}>已发货</span>
            </div>
            
            {/* 节点：已完成 - completed绿色(当前时绿色脉冲) */}
            <div className="relative z-10 flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                order.status === 'completed' 
                  ? 'bg-emerald-500 text-white animate-pulse' // 当前状态绿色+脉冲动画
                  : 'bg-gray-200 text-gray-400' // 未到达灰色
              }`}>
                <CheckCircle size={18} />
              </div>
              <span className={`text-xs mt-2 ${
                order.status === 'completed' ? 'text-emerald-500 font-medium' : 'text-gray-500'
              }`}>已完成</span>
            </div>
          </div>
          
          {order.status === 'cancelled' && (
            <div className="mt-4 text-center text-red-500 text-sm">
              订单已取消
            </div>
          )}
        </div>

        {/* 订单状态 */}
        <div className={`${status.bgColor} rounded-xl p-6 text-center`}>
          <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${status.bgColor} mb-3`}>
            <span className={status.color}>{status.icon}</span>
          </div>
          <h2 className={`text-xl font-bold ${status.color}`}>{status.label}</h2>
          {order.status === 'pending' && (
            <p className="text-sm text-gray-500 mt-2">请尽快完成支付</p>
          )}
          {order.status === 'shipped' && (
            <p className="text-sm text-gray-500 mt-2">商品正在配送中，请耐心等待</p>
          )}
        </div>

        {/* 非 pending 状态显示进度条 */}
        {order.status !== 'pending' && (
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between relative">
              {/* 进度条连接线 */}
              <div className="absolute top-4 left-8 right-8 h-0.5 bg-gray-200">
                <div 
                  className="h-full bg-emerald-500 transition-all duration-500"
                  style={{ 
                    width: order.status === 'paid' ? '33%' : 
                           order.status === 'shipped' ? '66%' : '100%' 
                  }}
                />
              </div>
              
              {['pending', 'paid', 'shipped', 'completed'].map((s, i) => {
                const statusOrder = ['pending', 'paid', 'shipped', 'completed'];
                const currentIndex = statusOrder.indexOf(order.status);
                const stepIndex = statusOrder.indexOf(s);
                const isCurrent = s === order.status;
                const isPast = stepIndex < currentIndex;
                const labels = ['待支付', '已支付', '已发货', '已完成'];
                
                return (
                  <div key={s} className="relative z-10 flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      isCurrent ? 'bg-sky-500 text-white' : isPast ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-400'
                    }`}>
                      {i + 1}
                    </div>
                    <span className={`text-xs mt-1 text-center ${
                      isCurrent ? 'text-sky-500 font-medium' : isPast ? 'text-emerald-500' : 'text-gray-400'
                    }`}>
                      {labels[i]}
                      {isCurrent && ' (当前)'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 收货信息 */}
        {order.address && (
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-sky-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-gray-900">{order.contactName}</span>
                  <span className="text-gray-500">{order.contactPhone}</span>
                </div>
                <p className="text-sm text-gray-600">{order.address}</p>
              </div>
            </div>
          </div>
        )}

        {/* 物流追踪 - 已支付及之后状态显示 */}
        {['paid', 'shipped', 'completed'].includes(order.status) && (
          <div className="bg-white rounded-xl shadow-sm p-4">
            <h2 className="font-medium text-gray-900 mb-4">物流追踪</h2>
            <div className="space-y-4">
              {(() => {
                const steps = [
                  { key: 'accepted', label: '商家已接单', time: order.paidAt ? order.paidAt + 60000 : null },
                  { key: 'preparing', label: '备货中', time: order.paidAt ? order.paidAt + 300000 : null },
                  { key: 'shipped', label: '已发货', time: order.shippedAt || (order.paidAt ? order.paidAt + 600000 : null) },
                  { key: 'transit', label: '运输中', time: order.shippedAt ? order.shippedAt + 3600000 : null },
                  { key: 'delivering', label: '派送中', time: order.status === 'completed' || order.shippedAt ? (order.shippedAt || Date.now()) + 7200000 : null },
                  { key: 'signed', label: '已签收', time: order.completedAt || null },
                ];
                
                const statusStepMap: Record<string, number> = {
                  paid: 2,
                  shipped: 4,
                  completed: 6,
                };
                const currentStepIndex = statusStepMap[order.status] || 0;
                
                return steps.map((step, index) => {
                  const isCompleted = index < currentStepIndex;
                  const isCurrent = index === currentStepIndex - 1 || (index === currentStepIndex - 1 && order.status === 'completed');
                  const isPending = index >= currentStepIndex;
                  
                  return (
                    <div key={step.key} className="flex items-start gap-3">
                      {/* 时间线节点 */}
                      <div className="flex flex-col items-center">
                        <div className={`w-3 h-3 rounded-full ${
                          isCompleted || isCurrent ? 'bg-emerald-500' : 'bg-gray-300'
                        }`} />
                        {index < steps.length - 1 && (
                          <div className={`w-0.5 h-8 ${
                            isCompleted ? 'bg-emerald-500' : 'bg-gray-200'
                          }`} />
                        )}
                      </div>
                      
                      {/* 内容 */}
                      <div className="flex-1 pb-4">
                        <div className="flex items-center justify-between">
                          <span className={`text-sm font-medium ${
                            isCurrent ? 'text-sky-500' : isCompleted ? 'text-emerald-600' : 'text-gray-400'
                          }`}>
                            {step.label}
                            {isCurrent && order.status !== 'completed' && ' (当前)'}
                          </span>
                          {step.time && (
                            <span className="text-xs text-gray-400">
                              {new Date(step.time).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          )}
                        </div>
                        {step.key === 'signed' && order.status === 'completed' && (
                          <p className="text-xs text-emerald-500 mt-1">签收成功，感谢您的信任！</p>
                        )}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        )}

        {/* 商品列表 */}
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-medium text-gray-900">商品信息</h2>
            <span className="text-sm text-gray-500">{order.items.length}件商品</span>
          </div>
          <div className="space-y-3">
            {order.items.map((item, index) => (
              <div key={index} className="flex items-center gap-3">
                <img
                  src={item.productImage}
                  alt={item.productName}
                  loading="lazy"
                  className="w-16 h-16 rounded-lg object-cover bg-gray-100"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {item.productName}
                  </p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-sm text-red-500">¥{item.price}</span>
                    <span className="text-xs text-gray-500">x{item.quantity}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 订单信息 */}
        <div className="bg-white rounded-xl shadow-sm p-4 space-y-3">
          <h2 className="font-medium text-gray-900 mb-2">订单信息</h2>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">订单编号</span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-mono text-gray-900">{order.orderNo}</span>
              <button
                onClick={handleCopyOrderNo}
                className="text-sky-500 hover:text-sky-600"
              >
                {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">创建时间</span>
            <span className="text-sm text-gray-900">
              {createdAt.toLocaleDateString()} {createdAt.toLocaleTimeString()}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">订单金额</span>
            <span className="text-lg font-bold text-red-500">¥{order.totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* 底部操作栏 */}
      {order.status === 'pending' && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-lg z-20">
          <div className="max-w-4xl mx-auto px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">
                剩余<span className={`font-mono font-bold ${countdown.minutes < 5 ? 'text-red-500' : 'text-orange-500'}`}>
                  {countdown.minutes}分{String(countdown.seconds).padStart(2, '0')}秒
                </span>
              </span>
              <button
                onClick={handleCancel}
                className="flex-1 py-3 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
              >
                取消订单
              </button>
              <button
                onClick={handlePay}
                disabled={isPaying}
                className={`flex-1 py-3 text-white rounded-lg transition-colors flex items-center justify-center gap-2 ${
                  isPaying ? 'bg-gray-400 cursor-not-allowed' : 'bg-sky-500 hover:bg-sky-600'
                }`}
              >
                {isPaying ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    支付中...
                  </>
                ) : (
                  '立即支付'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* paid/shipped/completed状态显示底部进度条 */}
      {['paid', 'shipped', 'completed'].includes(order.status) && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-lg z-20">
          <div className="max-w-4xl mx-auto px-4 py-3">
            {/* 底部状态进度条 */}
            <div className="flex items-center justify-between mb-2">
              {[
                { key: 'pending', label: '待支付', time: new Date(order.createdAt) },
                { key: 'paid', label: '已支付', time: order.paidAt ? new Date(order.paidAt) : null },
                { key: 'shipped', label: '已发货', time: order.shippedAt ? new Date(order.shippedAt) : null },
                { key: 'completed', label: '已完成', time: order.completedAt ? new Date(order.completedAt) : null }
              ].map((step, index) => {
                const statusOrder = ['pending', 'paid', 'shipped', 'completed'];
                const currentIndex = statusOrder.indexOf(order.status);
                const stepIndex = statusOrder.indexOf(step.key);
                const isCurrent = step.key === order.status;
                const isPast = stepIndex < currentIndex;
                const isFuture = stepIndex > currentIndex;
                
                return (
                  <div key={step.key} className="flex flex-col items-center flex-1">
                    <div className={`w-3 h-3 rounded-full ${
                      isCurrent ? 'bg-sky-500' : isPast ? 'bg-emerald-500' : 'bg-gray-300'
                    }`} />
                    <span className={`text-xs mt-1 ${
                      isCurrent ? 'text-sky-500 font-medium' : isPast ? 'text-emerald-500' : 'text-gray-400'
                    }`}>{step.label}</span>
                    {step.time && (
                      <span className="text-xs text-gray-400 mt-0.5">
                        {step.time.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            {order.status === 'shipped' && (
              <button
                onClick={handleConfirmReceive}
                className="w-full py-3 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
              >
                确认收货
              </button>
            )}
          </div>
        </div>
      )}

      {order.status === 'cancelled' && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-lg z-20">
          <div className="max-w-4xl mx-auto px-4 py-3 text-center text-gray-500">
            订单已取消
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetailPage;
