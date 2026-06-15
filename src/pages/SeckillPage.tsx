import { useState, useEffect } from 'react';
import { Zap, Clock, Filter } from 'lucide-react';
import { Layout } from '../components/Layout';
import { SeckillCard } from '../components/SeckillCard';
import { SeckillBanner } from '../components/SeckillBanner';
import { useSeckillStore } from '../stores/seckillStore';
import { useCartStore } from '../stores/cartStore';
import type { SeckillProduct } from '../types';

type FilterType = 'all' | 'upcoming' | 'ongoing' | 'ended';

function SeckillPage() {
  const { products, checkAndUpdateStatus, updateSessionStatus } = useSeckillStore();
  const addItem = useCartStore(state => state.addItem);
  const [filter, setFilter] = useState<FilterType>('all');

  // 处理秒杀商品购买
  const handleSeckillPurchase = (product: SeckillProduct) => {
    addItem(product, 1, true, product.seckillPrice);
  };

  // 定时检查状态
  useEffect(() => {
    checkAndUpdateStatus();
    updateSessionStatus();
    const interval = setInterval(() => {
      checkAndUpdateStatus();
      updateSessionStatus();
    }, 1000);
    return () => clearInterval(interval);
  }, [checkAndUpdateStatus, updateSessionStatus]);

  const filteredProducts = products.filter((p) => {
    if (filter === 'all') return true;
    if (filter === 'ended') return p.status === 'ended' || p.status === 'soldout';
    return p.status === filter;
  });

  const statusCounts = {
    all: products.length,
    upcoming: products.filter((p) => p.status === 'upcoming').length,
    ongoing: products.filter((p) => p.status === 'ongoing').length,
    ended: products.filter((p) => p.status === 'ended' || p.status === 'soldout').length
  };

  const filterButtons: { key: FilterType; label: string }[] = [
    { key: 'all', label: '全部' },
    { key: 'upcoming', label: '即将开始' },
    { key: 'ongoing', label: '进行中' },
    { key: 'ended', label: '已结束' }
  ];

  return (
    <Layout title="秒杀专区">
      {/* 活动预告横幅 */}
      <SeckillBanner />

      {/* Filter Tabs */}
      <section className="sticky top-14 lg:top-16 bg-white border-b z-40 px-4 py-3">
        <div className="flex items-center space-x-2 overflow-x-auto">
          <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
          {filterButtons.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                filter === key
                  ? 'bg-sky-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {label}
              {statusCounts[key] > 0 && (
                <span className="ml-1 text-xs">({statusCounts[key]})</span>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Products Grid */}
      <section className="px-4 py-4">
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredProducts.map((product) => (
              <SeckillCard key={product.id} product={product} onPurchase={handleSeckillPurchase} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Zap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">暂无{filter === 'all' ? '' : filter === 'upcoming' ? '即将开始的' : filter === 'ongoing' ? '进行中的' : '已结束的'}秒杀商品</p>
          </div>
        )}
      </section>

      {/* Rules */}
      <section className="px-4 py-4 mb-4">
        <div className="bg-gray-50 rounded-xl p-4">
          <h3 className="font-semibold text-gray-800 mb-3">秒杀规则</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start">
              <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-500 text-xs flex items-center justify-center mr-2 flex-shrink-0">1</span>
              每人每个秒杀商品限购1件
            </li>
            <li className="flex items-start">
              <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-500 text-xs flex items-center justify-center mr-2 flex-shrink-0">2</span>
              秒杀商品不与其他优惠同享
            </li>
            <li className="flex items-start">
              <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-500 text-xs flex items-center justify-center mr-2 flex-shrink-0">3</span>
              秒杀商品售出后不支持退换
            </li>
            <li className="flex items-start">
              <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-500 text-xs flex items-center justify-center mr-2 flex-shrink-0">4</span>
              请在倒计时结束前完成支付
            </li>
          </ul>
        </div>
      </section>
    </Layout>
  );
}

export default SeckillPage;
