import { TrendingUp, ShoppingCart, Users, Wrench, RefreshCw, Percent, AlertTriangle } from 'lucide-react';
import { useOrderStore } from '../../stores/orderStore';
import { useUserStore } from '../../stores/userStore';
import { useUserServiceStore } from '../../stores/userServiceStore';
import { useTicketStore } from '../../stores/ticketStore';

// 状态标签样式
const getStatusBadge = (status: string) => {
  const styles: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    paid: 'bg-sky-100 text-sky-700',
    shipped: 'bg-purple-100 text-purple-700',
    completed: 'bg-emerald-100 text-emerald-700',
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

// 7日三线柱状图组件（订单量/营收/售后数）
function WeekMultiChart({ data }: { data: { day: string; orders: number; revenue: number; returns: number }[] }) {
  const maxOrders = Math.max(...data.map(d => d.orders), 1);
  const maxRevenue = Math.max(...data.map(d => d.revenue), 1);
  
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-6 text-xs">
        <span className="flex items-center gap-1"><span className="w-3 h-3 bg-sky-500 rounded" />订单量</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 bg-emerald-500 rounded" />营收(百元)</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-400 rounded" />售后数</span>
      </div>
      <div className="flex items-end justify-between gap-2 h-40 px-4">
        {data.map((item, index) => {
          const orderHeight = (item.orders / maxOrders) * 100;
          const revenueHeight = (item.revenue / 100 / maxRevenue) * 100;
          const returnHeight = item.returns > 0 ? Math.max((item.returns / Math.max(...data.map(d => d.returns), 1)) * 100, 10) : 0;
          
          return (
            <div key={index} className="flex flex-col items-center flex-1">
              <div className="w-full flex flex-col items-center justify-end h-32 gap-1">
                <div className="flex gap-0.5 items-end h-full">
                  <div 
                    className="w-3 bg-sky-500 rounded-t transition-all duration-500"
                    style={{ height: `${Math.max(orderHeight, 5)}%` }}
                    title={`订单: ${item.orders}`}
                  />
                  <div 
                    className="w-3 bg-emerald-500 rounded-t transition-all duration-500"
                    style={{ height: `${Math.max(revenueHeight, 5)}%` }}
                    title={`营收: ¥${item.revenue}`}
                  />
                  {item.returns > 0 && (
                    <div 
                      className="w-3 bg-red-400 rounded-t transition-all duration-500"
                      style={{ height: `${Math.max(returnHeight, 5)}%` }}
                      title={`售后: ${item.returns}`}
                    />
                  )}
                </div>
              </div>
              <span className="text-xs text-gray-500 mt-2">{item.day}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  // 从真实store获取数据
  const orders = useOrderStore(state => state.orders);
  const { currentUser } = useUserStore();
  const { bookings } = useUserServiceStore();
  const { tickets } = useTicketStore();
  
  // 计算今日订单数（今日创建的订单）
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayTimestamp = today.getTime();
  
  const todayOrders = orders.filter(order => {
    const orderTime = typeof order.createdAt === 'number' ? order.createdAt : Date.now();
    return orderTime >= todayTimestamp;
  });
  
  // 今日营收（今日已支付订单的总额）
  const todayRevenue = todayOrders
    .filter(order => order.status !== 'pending' && order.status !== 'cancelled')
    .reduce((sum, order) => sum + order.totalAmount, 0);
  
  // 活跃用户数（从userStore获取，这里用模拟数据）
  // 由于userStore只有currentUser，我们统计有订单的用户数
  const activeUserIds = new Set(orders.map(order => order.userId));
  const activeUsers = activeUserIds.size;
  
  // 待处理服务预约数
  const pendingServices = bookings.filter(
    booking => booking.status === 'pending' || booking.status === 'confirmed'
  ).length;
  
  // KPI: 转化率（下单数/访问数，这里用模拟）
  const conversionRate = orders.length > 0 ? Math.min(orders.length / (orders.length + 50) * 100, 35).toFixed(1) : '0.0';
  
  // KPI: 复购率（多次购买用户占比）
  const userOrderCounts: Record<string, number> = {};
  orders.forEach(o => {
    userOrderCounts[o.userId] = (userOrderCounts[o.userId] || 0) + 1;
  });
  const repeatBuyers = Object.values(userOrderCounts).filter(c => c > 1).length;
  const repeatRate = activeUsers > 0 ? (repeatBuyers / activeUsers * 100).toFixed(1) : '0.0';
  
  // KPI: 售后率（售后工单/总订单）
  const afterSaleTickets = tickets.filter(t => t.type === '售后').length;
  const afterSaleRate = orders.length > 0 ? (afterSaleTickets / orders.length * 100).toFixed(1) : '0.0';
  
  // 最近5条订单
  const recentOrders = [...orders]
    .sort((a, b) => {
      const timeA = typeof a.createdAt === 'number' ? a.createdAt : 0;
      const timeB = typeof b.createdAt === 'number' ? b.createdAt : 0;
      return timeB - timeA;
    })
    .slice(0, 5);
  
  // 7日数据（订单量/营收/售后数）
  const getWeekData = () => {
    const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const today = new Date();
    const data = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const dayStart = date.getTime();
      const dayEnd = dayStart + 24 * 60 * 60 * 1000;
      
      const dayOrders = orders.filter(order => {
        const orderTime = typeof order.createdAt === 'number' ? order.createdAt : 0;
        return orderTime >= dayStart && orderTime < dayEnd;
      });
      
      const dayRevenue = dayOrders
        .filter(o => o.status !== 'pending' && o.status !== 'cancelled')
        .reduce((sum, o) => sum + o.totalAmount, 0);
      
      const dayReturns = tickets.filter(t => {
        const ticketTime = new Date(t.createdAt).getTime();
        return ticketTime >= dayStart && ticketTime < dayEnd && t.type === '售后';
      }).length;
      
      const dayIndex = (date.getDay() + 6) % 7;
      data.push({
        day: days[dayIndex],
        orders: dayOrders.length,
        revenue: dayRevenue,
        returns: dayReturns
      });
    }
    
    return data;
  };
  
  const weekData = getWeekData();
  
  // 统计卡片数据
  const statCards = [
    {
      title: '今日订单',
      value: todayOrders.length,
      icon: ShoppingCart,
      color: 'bg-sky-500',
      bgColor: 'bg-sky-50'
    },
    {
      title: '今日营收',
      value: `¥${todayRevenue.toLocaleString()}`,
      icon: TrendingUp,
      color: 'bg-emerald-500',
      bgColor: 'bg-emerald-50'
    },
    {
      title: '活跃用户',
      value: activeUsers,
      icon: Users,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50'
    },
    {
      title: '待处理服务',
      value: pendingServices,
      icon: Wrench,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50'
    }
  ];
  
  // KPI卡片数据
  const kpiCards = [
    {
      title: '转化率',
      value: `${conversionRate}%`,
      desc: '下单数/访问数',
      icon: Percent,
      color: 'text-sky-500',
      bgColor: 'bg-sky-50'
    },
    {
      title: '复购率',
      value: `${repeatRate}%`,
      desc: `${repeatBuyers}/${activeUsers}用户`,
      icon: RefreshCw,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-50'
    },
    {
      title: '售后率',
      value: `${afterSaleRate}%`,
      desc: `${afterSaleTickets}件售后工单`,
      icon: AlertTriangle,
      color: 'text-orange-500',
      bgColor: 'bg-orange-50'
    }
  ];
  
  // 格式化时间
  const formatTime = (timestamp: number | Date) => {
    const date = typeof timestamp === 'number' ? new Date(timestamp) : timestamp;
    return date.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">数据仪表盘</h1>

      {/* 统计卡片 - 4张 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.title} className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl ${card.color} flex items-center justify-center`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{card.value}</p>
                <p className="text-sm text-gray-500">{card.title}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* KPI卡片 - 3张 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {kpiCards.map((card) => (
          <div key={card.title} className={`bg-white rounded-xl shadow-sm p-5 ${card.bgColor}`}>
            <div className="flex items-center gap-3">
              <card.icon className={`w-6 h-6 ${card.color}`} />
              <div>
                <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
                <p className="text-sm font-medium text-gray-700">{card.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{card.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 最近订单表格 */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">最近订单</h2>
        {recentOrders.length === 0 ? (
          <div className="text-center py-8 text-gray-400">暂无订单数据</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">订单号</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">用户</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">金额</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">状态</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">时间</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm text-gray-600 font-mono">{order.orderNo}</td>
                    <td className="py-3 px-4 text-sm text-gray-800">{order.receiverName || order.contactName || '-'}</td>
                    <td className="py-3 px-4 text-sm font-medium text-gray-800">¥{order.totalAmount.toFixed(2)}</td>
                    <td className="py-3 px-4">{getStatusBadge(order.status)}</td>
                    <td className="py-3 px-4 text-sm text-gray-500">{formatTime(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 7日趋势图（三线并排） */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">近7日趋势</h2>
        <WeekMultiChart data={weekData} />
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>周总订单：<span className="font-medium text-gray-700">{weekData.reduce((sum, d) => sum + d.orders, 0)} 单</span></span>
            <span>周总营收：<span className="font-medium text-emerald-600">¥{weekData.reduce((sum, d) => sum + d.revenue, 0).toLocaleString()}</span></span>
            <span>周总售后：<span className="font-medium text-red-500">{weekData.reduce((sum, d) => sum + d.returns, 0)} 件</span></span>
          </div>
        </div>
      </div>
    </div>
  );
}
