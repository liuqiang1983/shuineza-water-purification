import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Package, CheckCircle, Clock, Truck, CreditCard, AlertCircle } from 'lucide-react';
import { useOrderStore } from '../stores/orderStore';
import { useTicketStore, TicketType } from '../stores/ticketStore';
import { useUserStore } from '../stores/userStore';
import type { Order } from '../types';

type ReturnStatus = 'submitted' | 'reviewing' | 'approved' | 'returned' | 'refunded';

interface ReturnRequest {
  id: string;
  orderId: string;
  orderNo: string;
  type: 'refund' | 'exchange';
  reason: string;
  description: string;
  status: ReturnStatus;
  createdAt: Date;
  updatedAt: Date;
}

// 模拟退货申请存储
const returnRequests: ReturnRequest[] = [];

export default function ReturnPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { orders } = useOrderStore();
  const { createTicket } = useTicketStore();
  const { currentUser } = useUserStore();

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [returnType, setReturnType] = useState<'refund' | 'exchange'>('refund');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<ReturnStatus>('submitted');

  // 已完成的订单
  const completedOrders = orders.filter(o => o.status === 'completed');

  useEffect(() => {
    if (orderId) {
      const order = orders.find(o => o.id === orderId);
      if (order && order.status === 'completed') {
        setSelectedOrder(order);
      }
    }
  }, [orderId, orders]);

  const reasons = [
    '商品质量问题',
    '商品与描述不符',
    '商品损坏',
    '收到错误商品',
    '其他原因',
  ];

  const handleSubmit = () => {
    if (!selectedOrder || !reason || !currentUser) return;

    // 创建退货工单
    const ticketType: TicketType = returnType === 'refund' ? '售后' : '售后';
    createTicket(
      currentUser.id,
      currentUser.name,
      ticketType,
      `申请${returnType === 'refund' ? '退货退款' : '换货'} - ${selectedOrder.orderNo}`,
      `原因: ${reason}\n描述: ${description}`,
      selectedOrder.id,
      selectedOrder.orderNo
    );

    setSubmitted(true);
  };

  const statusSteps = [
    { key: 'submitted', label: '已提交', icon: CheckCircle },
    { key: 'reviewing', label: '审核中', icon: Clock },
    { key: 'approved', label: '已通过', icon: CheckCircle },
    { key: 'returned', label: '已寄回', icon: Truck },
    { key: 'refunded', label: '已退款', icon: CreditCard },
  ];

  const getCurrentStepIndex = () => {
    return statusSteps.findIndex(s => s.key === currentStatus);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <header className="bg-white sticky top-0 z-10 shadow-sm">
          <div className="flex items-center h-14 px-4">
            <button onClick={() => navigate(-1)} className="p-2 -ml-2">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="ml-2 text-lg font-semibold">申请结果</h1>
          </div>
        </header>

        <div className="p-4">
          <div className="bg-white rounded-xl shadow-sm p-6 text-center mb-6">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-800 mb-2">提交成功</h2>
            <p className="text-gray-500">您的{returnType === 'refund' ? '退货退款' : '换货'}申请已提交，请等待客服审核</p>
          </div>

          {/* 进度条 */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-800 mb-4">处理进度</h3>
            <div className="relative">
              {/* 连接线 */}
              <div className="absolute top-5 left-5 right-5 h-0.5 bg-gray-200" />
              <div 
                className="absolute top-5 left-5 h-0.5 bg-green-500 transition-all duration-500"
                style={{ width: `${(getCurrentStepIndex() / (statusSteps.length - 1)) * 100}%` }}
              />

              <div className="relative flex justify-between">
                {statusSteps.map((step, index) => {
                  const Icon = step.icon;
                  const isCompleted = index <= getCurrentStepIndex();
                  const isCurrent = index === getCurrentStepIndex();

                  return (
                    <div key={step.key} className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center z-10 ${
                          isCompleted
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-200 text-gray-400'
                        } ${isCurrent ? 'ring-4 ring-green-200' : ''}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className={`text-xs mt-2 ${isCompleted ? 'text-green-600 font-medium' : 'text-gray-400'}`}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <button
              onClick={() => navigate('/support')}
              className="w-full py-3 bg-sky-500 text-white rounded-lg font-medium"
            >
              查看工单
            </button>
            <button
              onClick={() => navigate('/profile')}
              className="w-full py-3 bg-gray-100 text-gray-700 rounded-lg font-medium"
            >
              返回个人中心
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-white sticky top-0 z-10 shadow-sm">
        <div className="flex items-center h-14 px-4">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="ml-2 text-lg font-semibold">退换货申请</h1>
        </div>
      </header>

      <div className="p-4 space-y-4">
        {/* 选择订单 */}
        {!selectedOrder ? (
          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-800">选择订单</h3>
            </div>
            {completedOrders.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>暂无可退换的订单</p>
                <p className="text-sm mt-1">仅支持已完成的订单申请退换货</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {completedOrders.map(order => (
                  <button
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    className="w-full p-4 flex items-center gap-3 text-left hover:bg-gray-50"
                  >
                    <Package className="w-10 h-10 text-gray-400" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800 truncate">{order.orderNo}</p>
                      <p className="text-sm text-gray-500">
                        {order.items.length}件商品 · ¥{order.totalAmount.toFixed(2)}
                      </p>
                    </div>
                    <ArrowLeft className="w-5 h-5 text-gray-400 rotate-180" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* 已选订单 */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-500">已选订单</span>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-sm text-sky-500"
                >
                  重新选择
                </button>
              </div>
              <div className="flex items-center gap-3">
                <Package className="w-10 h-10 text-gray-400" />
                <div>
                  <p className="font-medium text-gray-800">{selectedOrder.orderNo}</p>
                  <p className="text-sm text-gray-500">
                    {selectedOrder.items.map(i => i.name).join('、')}
                  </p>
                </div>
              </div>
            </div>

            {/* 退换类型 */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-semibold text-gray-800 mb-3">申请类型</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setReturnType('refund')}
                  className={`p-4 rounded-lg border-2 text-center ${
                    returnType === 'refund'
                      ? 'border-sky-500 bg-sky-50'
                      : 'border-gray-200'
                  }`}
                >
                  <CreditCard className={`w-8 h-8 mx-auto mb-2 ${returnType === 'refund' ? 'text-sky-500' : 'text-gray-400'}`} />
                  <span className={returnType === 'refund' ? 'text-sky-600 font-medium' : 'text-gray-600'}>退货退款</span>
                </button>
                <button
                  onClick={() => setReturnType('exchange')}
                  className={`p-4 rounded-lg border-2 text-center ${
                    returnType === 'exchange'
                      ? 'border-sky-500 bg-sky-50'
                      : 'border-gray-200'
                  }`}
                >
                  <Package className={`w-8 h-8 mx-auto mb-2 ${returnType === 'exchange' ? 'text-sky-500' : 'text-gray-400'}`} />
                  <span className={returnType === 'exchange' ? 'text-sky-600 font-medium' : 'text-gray-600'}>换货</span>
                </button>
              </div>
            </div>

            {/* 退换原因 */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-semibold text-gray-800 mb-3">退换原因</h3>
              <div className="space-y-2">
                {reasons.map(r => (
                  <button
                    key={r}
                    onClick={() => setReason(r)}
                    className={`w-full p-3 rounded-lg border text-left ${
                      reason === r
                        ? 'border-sky-500 bg-sky-50 text-sky-600'
                        : 'border-gray-200 text-gray-600'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* 详细描述 */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-semibold text-gray-800 mb-3">详细描述</h3>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="请描述具体问题，以便我们更好地为您处理..."
                className="w-full h-32 p-3 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            {/* 提交按钮 */}
            <button
              onClick={handleSubmit}
              disabled={!reason}
              className={`w-full py-3 rounded-lg font-medium ${
                reason
                  ? 'bg-sky-500 text-white'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              提交申请
            </button>
          </>
        )}

        {/* 温馨提示 */}
        <div className="bg-amber-50 rounded-xl p-4">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-amber-800">
              <p className="font-medium mb-1">温馨提示</p>
              <ul className="list-disc list-inside space-y-1 text-amber-700">
                <li>仅支持已完成的订单申请退换货</li>
                <li>退货商品需保持原包装完好</li>
                <li>审核通过后请在7天内寄回商品</li>
                <li>退款将在收到商品后3-5个工作日内处理</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
