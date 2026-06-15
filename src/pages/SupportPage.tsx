import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Plus, Clock, CheckCircle, AlertCircle, Send, ChevronRight } from 'lucide-react';
import { useTicketStore, TicketType, TicketStatus, Ticket } from '../stores/ticketStore';
import { useUserStore } from '../stores/userStore';
import { useOrderStore } from '../stores/orderStore';

const ticketTypes: TicketType[] = ['售后', '物流', '技术', '投诉', '其他'];

const statusConfig: Record<TicketStatus, { label: string; color: string; bgColor: string }> = {
  pending: { label: '待处理', color: 'text-amber-600', bgColor: 'bg-amber-100' },
  processing: { label: '处理中', color: 'text-blue-600', bgColor: 'bg-blue-100' },
  resolved: { label: '已解决', color: 'text-green-600', bgColor: 'bg-green-100' },
  closed: { label: '已关闭', color: 'text-gray-600', bgColor: 'bg-gray-100' },
};

export default function SupportPage() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const navigate = useNavigate();
  const { tickets, createTicket, addReply, getTicketsByUser } = useTicketStore();
  const { currentUser } = useUserStore();
  const { orders } = useOrderStore();

  const [showCreate, setShowCreate] = useState(!ticketId);
  const [newType, setNewType] = useState<TicketType>('售后');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [replyContent, setReplyContent] = useState('');

  // 用户工单
  const userTickets = currentUser ? getTicketsByUser(currentUser.id) : [];

  // 当前查看的工单
  const currentTicket = ticketId ? tickets.find(t => t.id === ticketId) : null;

  const handleCreateTicket = () => {
    if (!currentUser || !newTitle.trim() || !newContent.trim()) return;

    const selectedOrder = selectedOrderId ? orders.find(o => o.id === selectedOrderId) : undefined;

    createTicket(
      currentUser.id,
      currentUser.name,
      newType,
      newTitle,
      newContent,
      selectedOrder?.id,
      selectedOrder?.orderNo
    );

    // 重置表单
    setNewTitle('');
    setNewContent('');
    setSelectedOrderId('');
    setShowCreate(false);
  };

  const handleReply = () => {
    if (!currentTicket || !replyContent.trim() || !currentUser) return;

    addReply(currentTicket.id, replyContent, false, currentUser.name);
    setReplyContent('');
  };

  const formatTime = (date: Date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));

    if (hours < 1) return '刚刚';
    if (hours < 24) return `${hours}小时前`;
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  // 工单详情页
  if (currentTicket) {
    const config = statusConfig[currentTicket.status];

    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <header className="bg-white sticky top-0 z-10 shadow-sm">
          <div className="flex items-center h-14 px-4">
            <button onClick={() => navigate('/support')} className="p-2 -ml-2">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="ml-2 text-lg font-semibold">工单详情</h1>
            <span className={`ml-auto px-2 py-1 rounded text-xs font-medium ${config.bgColor} ${config.color}`}>
              {config.label}
            </span>
          </div>
        </header>

        <div className="p-4 space-y-4">
          {/* 工单信息 */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs px-2 py-1 bg-sky-100 text-sky-600 rounded">{currentTicket.type}</span>
              {currentTicket.isUrgent && (
                <span className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> 超时
                </span>
              )}
            </div>
            <h2 className="text-lg font-semibold text-gray-800 mb-2">{currentTicket.title}</h2>
            {currentTicket.orderNo && (
              <p className="text-sm text-gray-500 mb-2">关联订单: {currentTicket.orderNo}</p>
            )}
            <p className="text-sm text-gray-600">{currentTicket.content}</p>
            <p className="text-xs text-gray-400 mt-3">{formatTime(currentTicket.createdAt)}</p>
          </div>

          {/* 对话记录 */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <h3 className="font-semibold text-gray-800 mb-4">对话记录</h3>
            <div className="space-y-4">
              {currentTicket.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      msg.sender === 'user'
                        ? 'bg-sky-500 text-white'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    <p className="text-xs mb-1 opacity-80">{msg.senderName}</p>
                    <p className="text-sm">{msg.content}</p>
                    <p className={`text-xs mt-1 ${msg.sender === 'user' ? 'text-sky-100' : 'text-gray-400'}`}>
                      {formatTime(msg.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 回复输入 */}
          {currentTicket.status !== 'closed' && (
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="输入回复内容..."
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <button
                  onClick={handleReply}
                  disabled={!replyContent.trim()}
                  className={`px-4 py-3 rounded-lg ${
                    replyContent.trim()
                      ? 'bg-sky-500 text-white'
                      : 'bg-gray-200 text-gray-400'
                  }`}
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 创建工单页
  if (showCreate) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <header className="bg-white sticky top-0 z-10 shadow-sm">
          <div className="flex items-center h-14 px-4">
            <button onClick={() => setShowCreate(false)} className="p-2 -ml-2">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="ml-2 text-lg font-semibold">新建工单</h1>
          </div>
        </header>

        <div className="p-4 space-y-4">
          {/* 工单类型 */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <h3 className="font-semibold text-gray-800 mb-3">工单类型</h3>
            <div className="flex flex-wrap gap-2">
              {ticketTypes.map(type => (
                <button
                  key={type}
                  onClick={() => setNewType(type)}
                  className={`px-4 py-2 rounded-lg text-sm ${
                    newType === type
                      ? 'bg-sky-500 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* 关联订单 */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <h3 className="font-semibold text-gray-800 mb-3">关联订单（可选）</h3>
            <select
              value={selectedOrderId}
              onChange={(e) => setSelectedOrderId(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              <option value="">不关联订单</option>
              {orders.map(order => (
                <option key={order.id} value={order.id}>
                  {order.orderNo} - ¥{order.totalAmount.toFixed(2)}
                </option>
              ))}
            </select>
          </div>

          {/* 标题 */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <h3 className="font-semibold text-gray-800 mb-3">问题描述</h3>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="请简要描述您的问题"
              className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          {/* 详细内容 */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <h3 className="font-semibold text-gray-800 mb-3">详细内容</h3>
            <textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="请详细描述您遇到的问题，以便我们更好地为您服务..."
              className="w-full h-32 p-3 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          {/* 提交按钮 */}
          <button
            onClick={handleCreateTicket}
            disabled={!newTitle.trim() || !newContent.trim()}
            className={`w-full py-3 rounded-lg font-medium ${
              newTitle.trim() && newContent.trim()
                ? 'bg-sky-500 text-white'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            提交工单
          </button>
        </div>
      </div>
    );
  }

  // 工单列表页
  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-white sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between h-14 px-4">
          <div className="flex items-center">
            <button onClick={() => navigate(-1)} className="p-2 -ml-2">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="ml-2 text-lg font-semibold">客服中心</h1>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1 px-3 py-1.5 bg-sky-500 text-white rounded-lg text-sm"
          >
            <Plus className="w-4 h-4" /> 新建工单
          </button>
        </div>
      </header>

      <div className="p-4 space-y-4">
        {/* 快捷入口 */}
        <div className="grid grid-cols-4 gap-3">
          {ticketTypes.map(type => (
            <button
              key={type}
              onClick={() => {
                setNewType(type);
                setShowCreate(true);
              }}
              className="bg-white rounded-xl shadow-sm p-4 text-center"
            >
              <MessageCircle className="w-6 h-6 mx-auto mb-2 text-sky-500" />
              <span className="text-xs text-gray-600">{type}</span>
            </button>
          ))}
        </div>

        {/* 我的工单 */}
        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">我的工单</h3>
            <span className="text-sm text-gray-500">{userTickets.length} 条记录</span>
          </div>

          {userTickets.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>暂无工单记录</p>
              <p className="text-sm mt-1">如有问题，请点击右上角新建工单</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {userTickets.map(ticket => {
                const config = statusConfig[ticket.status];
                return (
                  <Link
                    key={ticket.id}
                    to={`/support/${ticket.id}`}
                    className="flex items-center p-4 hover:bg-gray-50"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded">{ticket.type}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded ${config.bgColor} ${config.color}`}>
                          {config.label}
                        </span>
                        {ticket.isUrgent && (
                          <span className="text-xs px-1.5 py-0.5 bg-red-100 text-red-600 rounded">超时</span>
                        )}
                      </div>
                      <p className="font-medium text-gray-800 truncate">{ticket.title}</p>
                      <p className="text-sm text-gray-500 mt-1">{formatTime(ticket.createdAt)}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* 联系方式 */}
        <div className="bg-white rounded-xl shadow-sm p-4">
          <h3 className="font-semibold text-gray-800 mb-3">其他联系方式</h3>
          <div className="space-y-2 text-sm text-gray-600">
            <p>客服热线: 400-888-8888</p>
            <p>服务时间: 09:00 - 21:00</p>
            <p>邮箱: support@waternezha.com</p>
          </div>
        </div>
      </div>
    </div>
  );
}
