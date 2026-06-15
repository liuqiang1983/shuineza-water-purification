import { useState, useEffect } from 'react';
import { Search, MessageCircle, Clock, CheckCircle, AlertCircle, Send, X, ChevronDown } from 'lucide-react';
import { useTicketStore, TicketType, TicketStatus, Ticket } from '../../stores/ticketStore';
import { useAdminStore } from '../../stores/adminStore';

const ticketTypes: TicketType[] = ['售后', '物流', '技术', '投诉', '其他'];
const ticketStatuses: TicketStatus[] = ['pending', 'processing', 'resolved', 'closed'];

const statusConfig: Record<TicketStatus, { label: string; color: string; bgColor: string }> = {
  pending: { label: '待处理', color: 'text-amber-600', bgColor: 'bg-amber-100' },
  processing: { label: '处理中', color: 'text-blue-600', bgColor: 'bg-blue-100' },
  resolved: { label: '已解决', color: 'text-green-600', bgColor: 'bg-green-100' },
  closed: { label: '已关闭', color: 'text-gray-600', bgColor: 'bg-gray-100' },
};

export default function AdminTicketsPage() {
  const { tickets, updateTicketStatus, addReply, checkUrgentTickets } = useTicketStore();
  const { addAuditLog } = useAdminStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<TicketType | 'all'>('all');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [showStatusMenu, setShowStatusMenu] = useState(false);

  // 定期检查超时工单
  useEffect(() => {
    checkUrgentTickets();
    const interval = setInterval(checkUrgentTickets, 60000); // 每分钟检查一次
    return () => clearInterval(interval);
  }, [checkUrgentTickets]);

  // 筛选工单
  const filteredTickets = tickets.filter(ticket => {
    const matchSearch = ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === 'all' || ticket.status === statusFilter;
    const matchType = typeFilter === 'all' || ticket.type === typeFilter;
    return matchSearch && matchStatus && matchType;
  });

  // 统计数据
  const stats = {
    total: tickets.length,
    pending: tickets.filter(t => t.status === 'pending').length,
    processing: tickets.filter(t => t.status === 'processing').length,
    urgent: tickets.filter(t => t.isUrgent).length,
  };

  const handleStatusChange = (ticketId: string, newStatus: TicketStatus) => {
    updateTicketStatus(ticketId, newStatus);
    addAuditLog(
      `工单状态变更`,
      `工单 ${ticketId} 状态从 ${selectedTicket?.status} 变更为 ${newStatus}`,
      'admin',
      '管理员'
    );
    setShowStatusMenu(false);
    if (selectedTicket) {
      setSelectedTicket({ ...selectedTicket, status: newStatus });
    }
  };

  const handleReply = () => {
    if (!selectedTicket || !replyContent.trim()) return;

    addReply(selectedTicket.id, replyContent, true, '客服');
    addAuditLog(
      '工单回复',
      `回复工单 ${selectedTicket.id}`,
      'admin',
      '管理员'
    );
    setReplyContent('');

    // 更新selectedTicket
    const updatedTicket = tickets.find(t => t.id === selectedTicket.id);
    if (updatedTicket) {
      setSelectedTicket(updatedTicket);
    }
  };

  const formatTime = (date: Date) => {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">工单管理</h1>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">总工单</p>
          <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">待处理</p>
          <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">处理中</p>
          <p className="text-2xl font-bold text-blue-600">{stats.processing}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">超时工单</p>
          <p className="text-2xl font-bold text-red-600">{stats.urgent}</p>
        </div>
      </div>

      {/* 筛选 */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="搜索工单ID、标题、用户..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as TicketStatus | 'all')}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="all">全部状态</option>
            {ticketStatuses.map(s => (
              <option key={s} value={s}>{statusConfig[s].label}</option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TicketType | 'all')}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="all">全部类型</option>
            {ticketTypes.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 工单列表 */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">工单ID</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">用户</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">类型</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">标题</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">状态</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">创建时间</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTickets.map(ticket => {
                const config = statusConfig[ticket.status];
                return (
                  <tr key={ticket.id} className={`hover:bg-gray-50 ${ticket.isUrgent ? 'bg-red-50' : ''}`}>
                    <td className="px-4 py-3 text-sm font-mono text-gray-800">{ticket.id}</td>
                    <td className="px-4 py-3 text-sm text-gray-800">{ticket.userName}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">{ticket.type}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-800 max-w-xs truncate">{ticket.title}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded ${config.bgColor} ${config.color}`}>
                        {config.label}
                      </span>
                      {ticket.isUrgent && (
                        <span className="ml-1 text-xs px-2 py-1 bg-red-100 text-red-600 rounded">
                          超时
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{formatTime(ticket.createdAt)}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelectedTicket(ticket)}
                        className="text-sky-500 hover:text-sky-600 text-sm font-medium"
                      >
                        查看
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredTickets.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                    <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    暂无工单记录
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 工单详情弹窗 */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* 弹窗头部 */}
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-gray-800">{selectedTicket.id}</h2>
                <span className={`text-xs px-2 py-1 rounded ${statusConfig[selectedTicket.status].bgColor} ${statusConfig[selectedTicket.status].color}`}>
                  {statusConfig[selectedTicket.status].label}
                </span>
                {selectedTicket.isUrgent && (
                  <span className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> 超时
                  </span>
                )}
              </div>
              <button onClick={() => setSelectedTicket(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* 基本信息 */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">用户</p>
                    <p className="font-medium text-gray-800">{selectedTicket.userName}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">类型</p>
                    <p className="font-medium text-gray-800">{selectedTicket.type}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">关联订单</p>
                    <p className="font-medium text-gray-800">{selectedTicket.orderNo || '无'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">创建时间</p>
                    <p className="font-medium text-gray-800">{formatTime(selectedTicket.createdAt)}</p>
                  </div>
                </div>
              </div>

              {/* 标题和内容 */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">{selectedTicket.title}</h3>
                <p className="text-gray-600 text-sm">{selectedTicket.content}</p>
              </div>

              {/* 对话记录 */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-3">对话记录</h3>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {selectedTicket.messages.map(msg => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender === 'user' ? 'justify-start' : 'justify-end'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg p-3 ${
                          msg.sender === 'user'
                            ? 'bg-gray-100 text-gray-800'
                            : 'bg-sky-500 text-white'
                        }`}
                      >
                        <p className="text-xs mb-1 opacity-80">{msg.senderName}</p>
                        <p className="text-sm">{msg.content}</p>
                        <p className={`text-xs mt-1 ${msg.sender === 'user' ? 'text-gray-400' : 'text-sky-100'}`}>
                          {formatTime(msg.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="p-4 border-t border-gray-200 space-y-3">
              {/* 状态变更 */}
              <div className="relative">
                <button
                  onClick={() => setShowStatusMenu(!showStatusMenu)}
                  className="flex items-center justify-between w-full px-4 py-2 border border-gray-200 rounded-lg text-sm"
                >
                  <span>变更状态: {statusConfig[selectedTicket.status].label}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {showStatusMenu && (
                  <div className="absolute bottom-full left-0 right-0 mb-1 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden z-10">
                    {ticketStatuses.map(s => (
                      <button
                        key={s}
                        onClick={() => handleStatusChange(selectedTicket.id, s)}
                        className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 ${selectedTicket.status === s ? 'bg-sky-50 text-sky-600' : ''}`}
                      >
                        {statusConfig[s].label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 回复输入 */}
              {selectedTicket.status !== 'closed' && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder="输入回复内容..."
                    className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                    onKeyDown={(e) => e.key === 'Enter' && handleReply()}
                  />
                  <button
                    onClick={handleReply}
                    disabled={!replyContent.trim()}
                    className={`px-4 py-2 rounded-lg ${
                      replyContent.trim()
                        ? 'bg-sky-500 text-white'
                        : 'bg-gray-200 text-gray-400'
                    }`}
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
