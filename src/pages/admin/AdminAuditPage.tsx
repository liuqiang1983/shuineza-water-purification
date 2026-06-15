import { useState, useMemo } from 'react';
import { FileText, Search, Filter, Clock, User, Package, ShoppingCart, Wrench } from 'lucide-react';
import { useAdminStore, type AuditLog } from '../../stores/adminStore';

const actionLabels: Record<string, string> = {
  delete_product: '删除商品',
  update_product: '更新商品',
  update_user: '更新用户',
  order_paid: '订单支付',
  order_shipped: '订单发货',
  order_completed: '订单完成',
  order_cancelled: '订单取消',
  service_confirmed: '确认服务',
  service_completed: '完成服务',
  service_cancelled: '取消服务',
  update_points_config: '更新积分规则',
  delete_booking: '删除预约',
  update_booking: '更新预约'
};

const actionColors: Record<string, string> = {
  delete_product: 'bg-red-100 text-red-700',
  update_product: 'bg-blue-100 text-blue-700',
  update_user: 'bg-purple-100 text-purple-700',
  order_paid: 'bg-green-100 text-green-700',
  order_shipped: 'bg-orange-100 text-orange-700',
  order_completed: 'bg-emerald-100 text-emerald-700',
  order_cancelled: 'bg-gray-100 text-gray-700',
  service_confirmed: 'bg-cyan-100 text-cyan-700',
  service_completed: 'bg-emerald-100 text-emerald-700',
  service_cancelled: 'bg-gray-100 text-gray-700',
  update_points_config: 'bg-amber-100 text-amber-700',
  delete_booking: 'bg-red-100 text-red-700',
  update_booking: 'bg-blue-100 text-blue-700'
};

const targetTypeIcons: Record<string, typeof Package> = {
  product: Package,
  user: User,
  order: ShoppingCart,
  service: Wrench
};

function AdminAuditPage() {
  const { auditLogs } = useAdminStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('all');

  const filteredLogs = useMemo(() => {
    return auditLogs.filter(log => {
      const matchesSearch = 
        log.detail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.targetId?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
      
      const matchesFilter = actionFilter === 'all' || log.action === actionFilter;
      
      return matchesSearch && matchesFilter;
    });
  }, [auditLogs, searchTerm, actionFilter]);

  const uniqueActions = useMemo(() => {
    const actions = new Set(auditLogs.map(log => log.action));
    return Array.from(actions);
  }, [auditLogs]);

  const formatDate = (date: Date) => {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-sky-100 flex items-center justify-center">
            <FileText className="w-5 h-5 text-sky-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">审计日志</h1>
            <p className="text-sm text-gray-500">记录所有后台操作</p>
          </div>
        </div>
        <div className="text-sm text-gray-500">
          共 {auditLogs.length} 条记录
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索操作详情、操作人..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
          </div>
          
          {/* Action Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent appearance-none bg-white min-w-[160px]"
            >
              <option value="all">全部操作</option>
              {uniqueActions.map(action => (
                <option key={action} value={action}>
                  {actionLabels[action] || action}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Logs List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">暂无审计日志</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredLogs.map((log) => (
              <LogItem key={log.id} log={log} formatDate={formatDate} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function LogItem({ log, formatDate }: { log: AuditLog; formatDate: (date: Date) => string }) {
  const Icon = targetTypeIcons[log.targetType || ''] || FileText;
  const actionLabel = actionLabels[log.action] || log.action;
  const actionColor = actionColors[log.action] || 'bg-gray-100 text-gray-700';

  return (
    <div className="p-4 hover:bg-gray-50 transition-colors">
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${actionColor}`}>
          <Icon className="w-5 h-5" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${actionColor}`}>
              {actionLabel}
            </span>
            <span className="text-sm text-gray-900 font-medium">{log.detail}</span>
          </div>
          
          <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <User className="w-3 h-3" />
              <span>{log.userName}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{formatDate(log.createdAt)}</span>
            </div>
            {log.targetId && (
              <div className="flex items-center gap-1">
                <span className="text-gray-400">目标ID:</span>
                <span className="font-mono text-gray-600">{log.targetId}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminAuditPage;
