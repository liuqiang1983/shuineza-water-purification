import type { SeckillProduct, SeckillSession, Service, WaterKnowledge, UserDevice, ServiceBooking, FilterSubscription, RedeemGift } from '../types';

// 获取当前时间和结束时间
const now = Date.now();
const nowDate = new Date();
const currentHour = nowDate.getHours();
const getStartTime = (hoursFromNow: number) => now + hoursFromNow * 60 * 60 * 1000;
const getEndTime = (hoursFromStart: number, startTime: number) => startTime + hoursFromStart * 60 * 60 * 1000;

// 秒杀场次数据
export const seckillSessions: SeckillSession[] = [
  {
    id: 'morning',
    name: '早10点场',
    startTime: 10,
    endTime: 12,
    status: currentHour >= 10 && currentHour < 12 ? 'ongoing' : currentHour < 10 ? 'upcoming' : 'ended',
    products: ['seckill-1', 'seckill-2']
  },
  {
    id: 'afternoon',
    name: '午2点场',
    startTime: 14,
    endTime: 16,
    status: currentHour >= 14 && currentHour < 16 ? 'ongoing' : currentHour < 14 ? 'upcoming' : 'ended',
    products: ['seckill-3', 'seckill-4']
  },
  {
    id: 'evening',
    name: '晚8点场',
    startTime: 20,
    endTime: 22,
    status: currentHour >= 20 && currentHour < 22 ? 'ongoing' : currentHour < 20 ? 'upcoming' : 'ended',
    products: ['seckill-5', 'seckill-6']
  }
];

// 根据当前时间获取商品状态
const getProductStatus = (startHour: number, endHour: number, stock: number): 'upcoming' | 'ongoing' | 'soldout' | 'ended' => {
  if (stock <= 0) return 'soldout';
  if (currentHour < startHour) return 'upcoming';
  if (currentHour >= startHour && currentHour < endHour) return 'ongoing';
  return 'ended';
};

// 秒杀商品数据
export const seckillProducts: SeckillProduct[] = [
  {
    id: '1',
    name: 'RO反渗透净水器',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop',
    price: 2999,
    category: '净水器',
    description: '五级精滤，直饮无忧，智能提醒换芯',
    stock: 15,
    status: 'ongoing',
    createdAt: Date.now(),
    originalPrice: 2999,
    seckillPrice: 1999,
    seckillStock: 15,
    limitPerUser: 1,
    totalStock: 50,
    startTime: now - 2 * 60 * 60 * 1000, // 2小时前开始，进行中
    endTime: now + 2 * 60 * 60 * 1000,
    sessionId: currentHour >= 10 && currentHour < 12 ? 'morning' : currentHour >= 14 && currentHour < 16 ? 'afternoon' : 'evening'
  },
  {
    id: '2',
    name: '超滤净水器',
    image: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=400&h=300&fit=crop',
    price: 1599,
    category: '净水器',
    description: '保留矿物质，适合厨房用水',
    stock: 0,
    status: 'soldout',
    createdAt: Date.now(),
    originalPrice: 1599,
    seckillPrice: 999,
    seckillStock: 0,
    limitPerUser: 1,
    totalStock: 30,
    startTime: now - 3 * 60 * 60 * 1000,
    endTime: now + 1 * 60 * 60 * 1000,
    sessionId: 'morning'
  },
  {
    id: '3',
    name: '前置过滤器',
    image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&h=300&fit=crop',
    price: 699,
    category: '过滤器',
    description: '全屋净水第一道防线，延长家电寿命',
    stock: 35,
    status: 'upcoming',
    createdAt: Date.now(),
    originalPrice: 699,
    seckillPrice: 399,
    seckillStock: 35,
    limitPerUser: 1,
    totalStock: 100,
    startTime: getStartTime(1), // 1小时后开始
    endTime: getEndTime(3, getStartTime(1)),
    sessionId: 'afternoon'
  },
  {
    id: '4',
    name: '滤芯套装',
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=300&fit=crop',
    price: 399,
    category: '滤芯',
    description: 'PP棉+前置炭+RO膜，全套更换无忧',
    stock: 80,
    status: 'ongoing',
    createdAt: Date.now(),
    originalPrice: 399,
    seckillPrice: 199,
    seckillStock: 80,
    limitPerUser: 1,
    totalStock: 100,
    startTime: now - 1 * 60 * 60 * 1000,
    endTime: now + 5 * 60 * 60 * 1000,
    sessionId: 'evening'
  },
  {
    id: '5',
    name: '智能管线机',
    image: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=400&h=300&fit=crop',
    price: 1299,
    category: '管线机',
    description: '即热即饮，多档温度调节',
    stock: 25,
    status: 'upcoming',
    createdAt: Date.now(),
    originalPrice: 1299,
    seckillPrice: 799,
    seckillStock: 25,
    limitPerUser: 1,
    totalStock: 60,
    startTime: now + 4 * 60 * 60 * 1000,
    endTime: now + 6 * 60 * 60 * 1000,
    sessionId: 'afternoon'
  },
  {
    id: '6',
    name: '龙头净水器',
    image: 'https://images.unsplash.com/photo-1584905066893-7d5c142ba4e1?w=400&h=300&fit=crop',
    price: 299,
    category: '净水器',
    description: '紧凑设计，安装便捷',
    stock: 0,
    status: 'ended',
    createdAt: Date.now(),
    originalPrice: 299,
    seckillPrice: 149,
    seckillStock: 0,
    limitPerUser: 1,
    totalStock: 80,
    startTime: now - 5 * 60 * 60 * 1000,
    endTime: now - 3 * 60 * 60 * 1000,
    sessionId: 'morning'
  }
];

// 服务项目
export const services: Service[] = [
  {
    id: 'install',
    name: '上门安装',
    description: '专业师傅上门安装净水设备',
    price: 0,
    icon: 'Wrench',
    duration: '约1-2小时',
    category: '安装服务'
  },
  {
    id: 'filter',
    name: '滤芯更换',
    description: '专业更换滤芯，检测设备运行状态',
    price: 50,
    icon: 'RefreshCw',
    duration: '约30分钟',
    category: '维护保养'
  },
  {
    id: 'repair',
    name: '设备维修',
    description: '设备故障检测与维修服务',
    price: 100,
    icon: 'Settings',
    duration: '视故障情况',
    category: '维修服务'
  },
  {
    id: 'test',
    name: '水质检测',
    description: '上门检测家庭水质状况',
    price: 0,
    icon: 'Droplets',
    duration: '约30分钟',
    category: '检测服务'
  },
  {
    id: 'maintain',
    name: '定期保养',
    description: '设备深度清洗与维护保养',
    price: 80,
    icon: 'Shield',
    duration: '约1小时',
    category: '维护保养'
  }
];

// 水质百科
export const waterKnowledge: WaterKnowledge[] = [
  {
    id: 'tds',
    title: 'TDS值',
    summary: '溶解性总固体，反映水中溶解物质含量',
    content: 'TDS（Total Dissolved Solids）是溶解性总固体的缩写，它反映了水中溶解物质的总量。',
    category: '水质指标',
    tags: ['TDS', '纯净度'],
    createdAt: Date.now(),
    icon: 'Gauge',
    description: '溶解性总固体，反映水中溶解物质含量',
    normalRange: '0-50（纯净水）50-300（矿泉水）',
    tips: ['TDS越低，水质越纯净', 'RO净水器出水TDS通常在50以下', 'TDS过高可能影响口感']
  },
  {
    id: 'hardness',
    title: '水硬度',
    summary: '水中钙镁离子含量，影响水垢形成',
    content: '水的硬度主要由水中的钙离子和镁离子含量决定。',
    category: '水质指标',
    tags: ['硬度', '钙镁离子'],
    createdAt: Date.now(),
    icon: 'Diamond',
    description: '水中钙镁离子含量，影响水垢形成',
    normalRange: '0-60（软水）60-120（适中）',
    tips: ['硬水容易产生水垢', '软水更适合洗浴', '硬度适中最健康']
  },
  {
    id: 'chlorine',
    title: '余氯',
    summary: '自来水消毒残留的氯含量',
    content: '余氯是指水经过加氯消毒后，水中剩余的氯含量。',
    category: '水质指标',
    tags: ['余氯', '消毒'],
    createdAt: Date.now(),
    icon: 'FlaskConical',
    description: '自来水消毒残留的氯含量',
    normalRange: '0.05-0.5mg/L',
    tips: ['余氯过高会有异味', '煮沸可去除部分余氯', '活性炭可有效吸附余氯']
  },
  {
    id: 'ph',
    title: 'pH值',
    summary: '水的酸碱度指标',
    content: 'pH值是衡量水酸碱程度的重要指标，范围从0到14。',
    category: '水质指标',
    tags: ['pH', '酸碱度'],
    createdAt: Date.now(),
    icon: 'Scale',
    description: '水的酸碱度指标',
    normalRange: '6.5-8.5',
    tips: ['弱碱性水更适合人体', 'pH过低可能有腐蚀性', 'pH过高可能产生水垢']
  }
];

// 用户设备
export const userDevices: UserDevice[] = [
  {
    id: '1',
    userId: '1',
    productName: 'RO反渗透净水器',
    model: 'WZ-RO-2024',
    installDate: Date.now() - 180 * 24 * 60 * 60 * 1000,
    filterType: 'RO滤芯',
    filterEndDate: Date.now() + 30 * 24 * 60 * 60 * 1000,
    filterRemindDays: 30,
    name: 'RO反渗透净水器',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&h=200&fit=crop',
    purchaseDate: Date.now() - 180 * 24 * 60 * 60 * 1000
  },
  {
    id: '2',
    userId: '1',
    productName: '前置过滤器',
    model: 'WZ-PF-2023',
    installDate: Date.now() - 365 * 24 * 60 * 60 * 1000,
    filterType: 'PP棉滤芯',
    filterEndDate: Date.now() - 5 * 24 * 60 * 60 * 1000,
    filterRemindDays: -5,
    name: '前置过滤器',
    image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=200&h=200&fit=crop',
    purchaseDate: Date.now() - 365 * 24 * 60 * 60 * 1000
  }
];

// 滤芯订阅
export const filterSubscriptions: FilterSubscription[] = [
  {
    id: '1',
    userId: '1',
    filterType: 'RO滤芯',
    plan: 'quarterly',
    startDate: Date.now(),
    nextDelivery: Date.now() + 30 * 24 * 60 * 60 * 1000,
    status: 'active'
  }
];

// 服务预约记录
export const serviceBookings: ServiceBooking[] = [
  {
    id: '1',
    userId: '1',
    serviceType: 'install',
    serviceId: 'install',
    serviceName: '上门安装',
    address: '北京市朝阳区xxx路xxx小区1号楼101室',
    bookingTime: Date.now() - 30 * 24 * 60 * 60 * 1000,
    status: 'completed',
    createdAt: Date.now() - 30 * 24 * 60 * 60 * 1000,
    contactName: '张先生',
    contactPhone: '138****8888',
    scheduledDate: '2024-01-20',
    scheduledTime: '10:00-12:00'
  },
  {
    id: '2',
    userId: '1',
    serviceType: 'filter',
    serviceId: 'filter',
    serviceName: '滤芯更换',
    address: '北京市朝阳区xxx路xxx小区1号楼101室',
    bookingTime: Date.now(),
    status: 'pending',
    createdAt: Date.now(),
    contactName: '张先生',
    contactPhone: '138****8888',
    scheduledDate: '2024-07-15',
    scheduledTime: '14:00-16:00'
  }
];

// 时间段选项
export const timeSlots = [
  '09:00-11:00',
  '10:00-12:00',
  '14:00-16:00',
  '15:00-17:00',
  '16:00-18:00'
];

// 兑换礼品数据
export const redeemGifts: RedeemGift[] = [
  {
    id: 'gift-1',
    name: 'PPC复合滤芯套装',
    image: '🔧',
    points: 200,
    stock: 50,
    description: '高品质PP棉+活性炭复合滤芯，适用于主流净水器型号',
  },
  {
    id: 'gift-2',
    name: 'TDS水质检测笔',
    image: '🖊️',
    points: 150,
    stock: 100,
    description: '专业TDS检测笔，快速检测水质纯净度',
  },
  {
    id: 'gift-3',
    name: '50元优惠券',
    image: '🎫',
    points: 300,
    stock: 200,
    description: '全场通用优惠券，满200元可用',
  },
  {
    id: 'gift-4',
    name: 'RO反渗透膜',
    image: '💧',
    points: 500,
    stock: 30,
    description: '进口RO膜，过滤精度0.0001微米，使用寿命2年',
  },
  {
    id: 'gift-5',
    name: '前置过滤器',
    image: '⚙️',
    points: 400,
    stock: 20,
    description: '40微米精密过滤，保护全屋涉水家电',
  },
  {
    id: 'gift-6',
    name: '便携式净水壶',
    image: '🫗',
    points: 250,
    stock: 60,
    description: '便携设计，活性炭过滤，适合户外使用',
  },
];
