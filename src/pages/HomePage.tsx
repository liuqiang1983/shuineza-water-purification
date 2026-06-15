import { Link } from 'react-router-dom';
import { Zap, Wrench, BookOpen, ChevronRight, Droplets, Shield, Award, Truck, Sparkles, Package, RefreshCw } from 'lucide-react';
import { Layout } from '../components/Layout';
import { SeckillCountdownBar } from '../components/SeckillCountdownBar';
import { SeckillCard } from '../components/SeckillCard';
import { ServiceCard } from '../components/ServiceCard';
import { useSeckillStore } from '../stores/seckillStore';
import { useCartStore } from '../stores/cartStore';
import { useOrderStore } from '../stores/orderStore';
import { services } from '../data/mockData';
import type { SeckillProduct } from '../types';

function HomePage() {
  const { products, updateSessionStatus } = useSeckillStore();
  const addItem = useCartStore(state => state.addItem);
  const orders = useOrderStore(state => state.orders);
  
  // 更新场次状态
  useSeckillStore.getState().updateSessionStatus();
  
  const ongoingProducts = products.filter(p => p.status === 'ongoing' || p.status === 'upcoming');

  // 处理秒杀商品购买
  const handleSeckillPurchase = (product: SeckillProduct) => {
    addItem(product, 1, true, product.seckillPrice);
  };

  // 智能推荐逻辑
  const getRecommendations = () => {
    // 获取用户购买过的商品名称
    const purchasedProductNames = orders
      .filter(o => o.status !== 'cancelled')
      .flatMap(o => o.items.map(item => item.name.toLowerCase()));
    
    const hasBoughtPurifier = purchasedProductNames.some(name => 
      name.includes('净水器') || name.includes('ro') || name.includes('超滤')
    );
    const filterPurchaseCount = purchasedProductNames.filter(name => 
      name.includes('滤芯') || name.includes('滤膜')
    ).length;
    
    const recommendations = [];
    
    // 买过净水器 → 推荐滤芯
    if (hasBoughtPurifier) {
      recommendations.push({
        type: 'product',
        title: '滤芯套装',
        description: '您的净水器需要定期更换滤芯',
        icon: Package,
        link: '/seckill',
        bgColor: 'bg-sky-100',
        iconColor: 'text-sky-500'
      });
    }
    
    // 多次购买滤芯 → 推荐订阅服务
    if (filterPurchaseCount >= 2) {
      recommendations.push({
        type: 'service',
        title: '滤芯订阅服务',
        description: '自动配送，省心省力更省钱',
        icon: RefreshCw,
        link: '/service',
        bgColor: 'bg-emerald-100',
        iconColor: 'text-emerald-500'
      });
    }
    
    // 如果没有购买记录，推荐热门产品
    if (recommendations.length === 0) {
      recommendations.push({
        type: 'product',
        title: 'RO反渗透净水器',
        description: '五级精滤，直饮无忧',
        icon: Package,
        link: '/seckill',
        bgColor: 'bg-purple-100',
        iconColor: 'text-purple-500'
      });
    }
    
    return recommendations;
  };
  
  const recommendations = getRecommendations();

  return (
    <Layout>
      {/* Hero Banner */}
      <section className="relative h-64 lg:h-96 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-400 via-sky-500 to-emerald-400">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
        </div>
        <div className="relative h-full flex flex-col items-center justify-center text-white px-4">
          <div className="w-20 h-20 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center mb-4">
            <img src="/logo.png" alt="水哪吒净水" className="w-14 h-14 object-contain" />
          </div>
          <h1 className="text-3xl lg:text-5xl font-bold mb-2">水哪吒净水</h1>
          <p className="text-lg lg:text-xl text-white/90">喝好水，找水哪吒</p>
          <div className="mt-6 flex flex-nowrap justify-center gap-2 text-xs">
            <div className="flex items-center bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full whitespace-nowrap">
              <Shield className="w-3.5 h-3.5 mr-1.5 flex-shrink-0" />
              品质保障
            </div>
            <div className="flex items-center bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full whitespace-nowrap">
              <Award className="w-3.5 h-3.5 mr-1.5 flex-shrink-0" />
              专业服务
            </div>
            <div className="flex items-center bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full whitespace-nowrap">
              <Truck className="w-3.5 h-3.5 mr-1.5 flex-shrink-0" />
              极速配送
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="px-4 py-6">
        <div className="grid grid-cols-4 gap-4">
          <Link to="/seckill" className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center mb-2">
              <Zap className="w-6 h-6 text-red-500" />
            </div>
            <span className="text-xs text-gray-600">限时秒杀</span>
          </Link>
          <Link to="/service" className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-xl bg-sky-50 flex items-center justify-center mb-2">
              <Wrench className="w-6 h-6 text-sky-500" />
            </div>
            <span className="text-xs text-gray-600">净水服务</span>
          </Link>
          <Link to="/knowledge" className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center mb-2">
              <BookOpen className="w-6 h-6 text-emerald-500" />
            </div>
            <span className="text-xs text-gray-600">水质百科</span>
          </Link>
          <Link to="/profile" className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center mb-2">
              <Droplets className="w-6 h-6 text-purple-500" />
            </div>
            <span className="text-xs text-gray-600">我的设备</span>
          </Link>
        </div>
      </section>

      {/* Seckill Section */}
      <section className="px-4 py-4">
        {/* 秒杀倒计时条 */}
        <SeckillCountdownBar />
        
        {/* 秒杀商品列表 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          {ongoingProducts.slice(0, 2).map((product) => (
            <SeckillCard key={product.id} product={product} onPurchase={handleSeckillPurchase} />
          ))}
        </div>
      </section>

      {/* Services Section */}
      <section className="px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <Wrench className="w-5 h-5 text-sky-500 mr-2" />
            <h2 className="text-lg font-bold text-gray-800">净水服务</h2>
          </div>
          <Link to="/service" className="flex items-center text-sky-500 text-sm">
            查看更多
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.slice(0, 4).map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>

      {/* Brand Section */}
      <section className="px-4 py-6">
        <div className="bg-gradient-to-br from-sky-50 to-emerald-50 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">为什么选择水哪吒</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-lg bg-sky-100 flex items-center justify-center flex-shrink-0">
                <Shield className="w-5 h-5 text-sky-500" />
              </div>
              <div>
                <h3 className="font-medium text-gray-800 text-sm">品质保障</h3>
                <p className="text-xs text-gray-500 mt-1">正品保证，假一赔十</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                <Award className="w-5 h-5 text-emerald-500" />
              </div>
              <div>
                <h3 className="font-medium text-gray-800 text-sm">专业团队</h3>
                <p className="text-xs text-gray-500 mt-1">持证上岗，服务规范</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                <Truck className="w-5 h-5 text-purple-500" />
              </div>
              <div>
                <h3 className="font-medium text-gray-800 text-sm">极速配送</h3>
                <p className="text-xs text-gray-500 mt-1">48小时内送货上门</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                <Wrench className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <h3 className="font-medium text-gray-800 text-sm">售后无忧</h3>
                <p className="text-xs text-gray-500 mt-1">7天无理由退换</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Smart Recommendations */}
      {recommendations.length > 0 && (
        <section className="px-4 py-6">
          <div className="flex items-center mb-4">
            <Sparkles className="w-5 h-5 text-amber-500 mr-2" />
            <h2 className="text-lg font-bold text-gray-800">为您推荐</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.map((rec, index) => (
              <Link
                key={index}
                to={rec.link}
                className="bg-white rounded-xl shadow-sm p-4 flex items-center space-x-4 hover:shadow-md transition-shadow active:scale-[0.98]"
              >
                <div className={`w-14 h-14 rounded-xl ${rec.bgColor} flex items-center justify-center flex-shrink-0`}>
                  <rec.icon className={`w-7 h-7 ${rec.iconColor}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900">{rec.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{rec.description}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </Layout>
  );
}

export default HomePage;
