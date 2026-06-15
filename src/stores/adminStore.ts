import { create } from 'zustand';

// 管理后台订单类型
export interface AdminOrder {
  id: string;
  orderNo: string;
  userId: string;
  userName: string;
  userPhone: string;
  productId: string;
  productName: string;
  quantity: number;
  amount: number;
  status: 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled';
  createdAt: Date;
  address: string;
  items: { productId: string; name: string; quantity: number; price: number }[];
  totalAmount: number;
}

// 管理后台商品类型
export interface AdminProduct {
  id: string;
  name: string;
  image: string;
  originalPrice: number;
  seckillPrice: number;
  stock: number;
  totalStock: number;
  status: 'active' | 'inactive';
  isSeckill: boolean;
  seckillStartTime: string;
  seckillEndTime: string;
  description: string;
}

// 管理后台用户类型
export interface AdminUserItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatar: string;
  registeredAt: Date;
  orderCount: number;
  totalSpent: number;
  status: 'active' | 'inactive';
  points: number;
  referralCode: string;
}

// 管理后台百科文章类型
export interface AdminKnowledgeArticle {
  id: string;
  title: string;
  category: string;
  content: string;
  author: string;
  views: number;
  status: 'published' | 'draft';
  createdAt: Date;
  updatedAt: Date;
}

// 管理后台服务预约类型
export interface AdminServiceBooking {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  serviceId: string;
  serviceName: string;
  scheduledDate: string;
  scheduledTime: string;
  address: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: Date;
  remark: string;
}

// 积分规则配置
export interface PointsConfig {
  registerReward: number;    // 注册赠送积分
  referralReward: number;    // 推荐奖励积分
  referredReward: number;    // 被推荐奖励积分
  firstOrderReward: number;  // 首单奖励积分
  checkinReward: number;     // 签到积分
}

// 审计日志类型
export interface AuditLog {
  id: string;
  action: string;           // 操作类型：delete_product, update_user, ship_order等
  detail: string;           // 操作详情描述
  userId: string;           // 操作人ID
  userName: string;         // 操作人名称
  targetId?: string;        // 被操作对象ID
  targetType?: string;      // 被操作对象类型：product, user, order等
  createdAt: Date;
}

interface AdminState {
  orders: AdminOrder[];
  products: AdminProduct[];
  users: AdminUserItem[];
  knowledgeArticles: AdminKnowledgeArticle[];
  serviceBookings: AdminServiceBooking[];
  pointsConfig: PointsConfig;
  auditLogs: AuditLog[];  // 审计日志
  
  // Statistics
  getTodayOrders: () => AdminOrder[];
  getTodayRevenue: () => number;
  getActiveUsers: () => number;
  getPendingServices: () => number;
  getWeeklySalesData: () => { date: string; amount: number; orders: number }[];
  getTodayPointsIssued: () => number;
  getTodayRedemptions: () => number;
  
  // Actions
  updateOrderStatus: (orderId: string, status: AdminOrder['status']) => void;
  updateProductStatus: (productId: string, status: AdminProduct['status']) => void;
  updateProduct: (productId: string, data: Partial<AdminProduct>) => void;
  deleteProduct: (productId: string) => void;
  updateServiceStatus: (bookingId: string, status: AdminServiceBooking['status']) => void;
  updateBooking: (bookingId: string, data: Partial<AdminServiceBooking>) => void;
  deleteBooking: (bookingId: string) => void;
  cancelBooking: (bookingId: string) => void;
  updateKnowledgeArticle: (articleId: string, data: Partial<AdminKnowledgeArticle>) => void;
  addKnowledgeArticle: (article: Omit<AdminKnowledgeArticle, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateUser: (userId: string, data: Partial<AdminUserItem>) => void;
  updatePointsConfig: (config: Partial<PointsConfig>) => void;
  addAuditLog: (action: string, detail: string, userId?: string, userName?: string, targetId?: string, targetType?: string) => void;
}

// 生成模拟数据
const generateOrders = (): AdminOrder[] => {
  const orders: AdminOrder[] = [];
  const statuses: AdminOrder['status'][] = ['pending', 'paid', 'shipped', 'completed', 'cancelled'];
  const products = ['RO反渗透净水器', '超滤净水器', '前置过滤器', '滤芯套装'];
  
  for (let i = 1; i <= 50; i++) {
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));
    
    orders.push({
      id: `order-${i}`,
      orderNo: `WZ${Date.now() - i * 100000}`,
      userId: `user-${Math.floor(Math.random() * 100)}`,
      userName: `用户${Math.floor(Math.random() * 100)}`,
      userPhone: `138****${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      productId: `product-${Math.floor(Math.random() * 4)}`,
      productName: products[Math.floor(Math.random() * products.length)],
      quantity: Math.floor(Math.random() * 3) + 1,
      amount: Math.floor(Math.random() * 3000) + 500,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      createdAt: date,
      address: `北京市朝阳区xxx路xxx小区${Math.floor(Math.random() * 10)}号楼`,
      items: [{ productId: `product-${Math.floor(Math.random() * 4)}`, name: products[Math.floor(Math.random() * products.length)], quantity: Math.floor(Math.random() * 3) + 1, price: Math.floor(Math.random() * 3000) + 500 }],
      totalAmount: Math.floor(Math.random() * 3000) + 500
    });
  }
  
  return orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
};

const generateProducts = (): AdminProduct[] => {
  return [
    {
      id: 'product-1',
      name: 'RO反渗透净水器',
      image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&h=200&fit=crop',
      originalPrice: 2999,
      seckillPrice: 1999,
      stock: 15,
      totalStock: 50,
      status: 'active',
      isSeckill: true,
      seckillStartTime: '10:00',
      seckillEndTime: '12:00',
      description: '五级精滤，直饮无忧，智能提醒换芯'
    },
    {
      id: 'product-2',
      name: '超滤净水器',
      image: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=200&h=200&fit=crop',
      originalPrice: 1599,
      seckillPrice: 999,
      stock: 30,
      totalStock: 30,
      status: 'active',
      isSeckill: true,
      seckillStartTime: '14:00',
      seckillEndTime: '16:00',
      description: '保留矿物质，适合厨房用水'
    },
    {
      id: 'product-3',
      name: '前置过滤器',
      image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=200&h=200&fit=crop',
      originalPrice: 699,
      seckillPrice: 399,
      stock: 35,
      totalStock: 100,
      status: 'active',
      isSeckill: true,
      seckillStartTime: '20:00',
      seckillEndTime: '22:00',
      description: '全屋净水第一道防线'
    },
    {
      id: 'product-4',
      name: '滤芯套装',
      image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=200&h=200&fit=crop',
      originalPrice: 399,
      seckillPrice: 199,
      stock: 80,
      totalStock: 100,
      status: 'active',
      isSeckill: true,
      seckillStartTime: '08:00',
      seckillEndTime: '10:00',
      description: 'PP棉+前置炭+RO膜'
    },
    {
      id: 'product-5',
      name: '管线饮水机',
      image: 'https://images.unsplash.com/photo-1570831739435-6601aa3fa4fb?w=200&h=200&fit=crop',
      originalPrice: 899,
      seckillPrice: 599,
      stock: 25,
      totalStock: 50,
      status: 'inactive',
      isSeckill: false,
      seckillStartTime: '',
      seckillEndTime: '',
      description: '即热式饮水机，3秒出热水'
    }
  ];
};

const generateUsers = (): AdminUserItem[] => {
  const users: AdminUserItem[] = [];
  
  for (let i = 1; i <= 100; i++) {
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 365));
    
    users.push({
      id: `user-${i}`,
      name: `用户${i}`,
      phone: `138****${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      email: `user${i}@example.com`,
      avatar: `https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop`,
      registeredAt: date,
      orderCount: Math.floor(Math.random() * 10),
      totalSpent: Math.floor(Math.random() * 10000),
      status: Math.random() > 0.1 ? 'active' : 'inactive',
      points: Math.floor(Math.random() * 1000),
      referralCode: `REF${Math.random().toString(36).substring(2, 8).toUpperCase()}`
    });
  }
  
  return users;
};

const generateKnowledgeArticles = (): AdminKnowledgeArticle[] => {
  return [
    {
      id: 'article-1',
      title: '什么是TDS值？如何正确理解水质指标',
      category: '水质指标',
      content: 'TDS是溶解性总固体的英文缩写...',
      author: '水哪吒专家',
      views: 1520,
      status: 'published',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-20')
    },
    {
      id: 'article-2',
      title: '家庭净水器选购指南',
      category: '选购指南',
      content: '选购净水器需要考虑多方面因素...',
      author: '水哪吒专家',
      views: 2340,
      status: 'published',
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-18')
    },
    {
      id: 'article-3',
      title: 'RO膜和超滤膜的区别',
      category: '技术解析',
      content: 'RO膜和超滤膜是两种不同的过滤技术...',
      author: '水哪吒专家',
      views: 890,
      status: 'published',
      createdAt: new Date('2024-01-05'),
      updatedAt: new Date('2024-01-12')
    },
    {
      id: 'article-4',
      title: '滤芯更换周期详解',
      category: '使用指南',
      content: '不同类型的滤芯有不同的更换周期...',
      author: '水哪吒专家',
      views: 1780,
      status: 'draft',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-08')
    }
  ];
};

const generateServiceBookings = (): AdminServiceBooking[] => {
  const bookings: AdminServiceBooking[] = [];
  const services = ['上门安装', '滤芯更换', '设备维修', '水质检测', '定期保养'];
  const statuses: AdminServiceBooking['status'][] = ['pending', 'confirmed', 'completed', 'cancelled'];
  
  for (let i = 1; i <= 20; i++) {
    const date = new Date();
    date.setDate(date.getDate() + Math.floor(Math.random() * 7));
    
    bookings.push({
      id: `booking-${i}`,
      userId: `user-${Math.floor(Math.random() * 100)}`,
      userName: `用户${Math.floor(Math.random() * 100)}`,
      userPhone: `138****${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      serviceId: `service-${Math.floor(Math.random() * 5)}`,
      serviceName: services[Math.floor(Math.random() * services.length)],
      scheduledDate: date.toISOString().split('T')[0],
      scheduledTime: `${9 + Math.floor(Math.random() * 8)}:00-${10 + Math.floor(Math.random() * 8)}:00`,
      address: `北京市朝阳区xxx路xxx小区${Math.floor(Math.random() * 10)}号楼`,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      remark: ''
    });
  }
  
  return bookings.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
};

export const useAdminStore = create<AdminState>((set, get) => ({
  orders: generateOrders(),
  products: generateProducts(),
  users: generateUsers(),
  knowledgeArticles: generateKnowledgeArticles(),
  serviceBookings: generateServiceBookings(),
  pointsConfig: {
    registerReward: 30,
    referralReward: 50,
    referredReward: 30,
    firstOrderReward: 100,
    checkinReward: 5
  },
  auditLogs: [],

  getTodayOrders: () => {
    const today = new Date().toDateString();
    return get().orders.filter(o => o.createdAt.toDateString() === today);
  },

  getTodayRevenue: () => {
    return get()
      .getTodayOrders()
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.amount, 0);
  },

  getActiveUsers: () => {
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    return get().users.filter(u => u.registeredAt >= weekAgo).length;
  },

  getPendingServices: () => {
    return get().serviceBookings.filter(
      b => b.status === 'pending' || b.status === 'confirmed'
    ).length;
  },

  getWeeklySalesData: () => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayOrders = get().orders.filter(
        o => o.createdAt.toDateString() === date.toDateString()
      );
      data.push({
        date: `${date.getMonth() + 1}/${date.getDate()}`,
        amount: dayOrders.reduce((sum, o) => sum + (o.status !== 'cancelled' ? o.amount : 0), 0),
        orders: dayOrders.length
      });
    }
    return data;
  },

  getTodayPointsIssued: () => {
    // 模拟今日积分发放数据
    return Math.floor(Math.random() * 500) + 100;
  },

  getTodayRedemptions: () => {
    // 模拟今日兑换数据
    return Math.floor(Math.random() * 20) + 5;
  },

  updateOrderStatus: (orderId, status) => {
    const order = get().orders.find(o => o.id === orderId);
    const actionMap: Record<string, string> = {
      paid: '订单支付',
      shipped: '订单发货',
      completed: '订单完成',
      cancelled: '订单取消'
    };
    set((state) => ({
      orders: state.orders.map(o =>
        o.id === orderId ? { ...o, status } : o
      )
    }));
    get().addAuditLog(
      `order_${status}`,
      `${actionMap[status] || '订单状态变更'}：${order?.orderNo || orderId}`,
      'admin',
      '管理员',
      orderId,
      'order'
    );
  },

  updateProductStatus: (productId, status) => {
    set((state) => ({
      products: state.products.map(p =>
        p.id === productId ? { ...p, status } : p
      )
    }));
  },

  updateProduct: (productId, data) => {
    const product = get().products.find(p => p.id === productId);
    set((state) => ({
      products: state.products.map(p =>
        p.id === productId ? { ...p, ...data } : p
      )
    }));
    get().addAuditLog('update_product', `更新商品：${product?.name || productId}`, 'admin', '管理员', productId, 'product');
  },

  deleteProduct: (productId) => {
    const product = get().products.find(p => p.id === productId);
    set((state) => ({
      products: state.products.filter(p => p.id !== productId)
    }));
    get().addAuditLog('delete_product', `删除商品：${product?.name || productId}`, 'admin', '管理员', productId, 'product');
  },

  updateServiceStatus: (bookingId, status) => {
    const booking = get().serviceBookings.find(b => b.id === bookingId);
    const statusMap: Record<string, string> = {
      confirmed: '确认',
      completed: '完成',
      cancelled: '取消'
    };
    set((state) => ({
      serviceBookings: state.serviceBookings.map(b =>
        b.id === bookingId ? { ...b, status } : b
      )
    }));
    get().addAuditLog(
      `service_${status}`,
      `${statusMap[status] || '更新'}服务预约：${booking?.serviceName || bookingId}`,
      'admin',
      '管理员',
      bookingId,
      'service'
    );
  },

  updateBooking: (bookingId, data) => {
    set((state) => ({
      serviceBookings: state.serviceBookings.map(b =>
        b.id === bookingId ? { ...b, ...data } : b
      )
    }));
  },

  deleteBooking: (bookingId) => {
    set((state) => ({
      serviceBookings: state.serviceBookings.filter(b => b.id !== bookingId)
    }));
  },

  cancelBooking: (bookingId) => {
    set((state) => ({
      serviceBookings: state.serviceBookings.map(b =>
        b.id === bookingId ? { ...b, status: 'cancelled' as const } : b
      )
    }));
  },

  updateKnowledgeArticle: (articleId, data) => {
    set((state) => ({
      knowledgeArticles: state.knowledgeArticles.map(a =>
        a.id === articleId ? { ...a, ...data, updatedAt: new Date() } : a
      )
    }));
  },

  addKnowledgeArticle: (article) => {
    const newArticle: AdminKnowledgeArticle = {
      ...article,
      id: `article-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    set((state) => ({
      knowledgeArticles: [newArticle, ...state.knowledgeArticles]
    }));
  },

  updateUser: (userId, data) => {
    const user = get().users.find(u => u.id === userId);
    set((state) => ({
      users: state.users.map(u =>
        u.id === userId ? { ...u, ...data } : u
      )
    }));
    get().addAuditLog('update_user', `更新用户信息：${user?.name || userId}`, 'admin', '管理员', userId, 'user');
  },

  updatePointsConfig: (config) => {
    set((state) => ({
      pointsConfig: { ...state.pointsConfig, ...config }
    }));
    get().addAuditLog('update_points_config', `更新积分规则配置`, 'admin', '管理员');
  },

  addAuditLog: (action, detail, userId = 'admin', userName = '管理员', targetId, targetType) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      action,
      detail,
      userId,
      userName,
      targetId,
      targetType,
      createdAt: new Date()
    };
    set((state) => ({
      auditLogs: [newLog, ...state.auditLogs].slice(0, 100) // 保留最近100条
    }));
  }
}));
