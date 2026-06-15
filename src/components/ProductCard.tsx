import React, { memo } from 'react';
import { ShoppingCart, Clock } from 'lucide-react';
import type { Product, SeckillProduct } from '../types';
import { useCartStore } from '../stores/cartStore';

interface ProductCardProps {
  product: Product | SeckillProduct;
  showAddButton?: boolean;
  className?: string;
  onAddToCart?: (product: Product | SeckillProduct, quantity: number) => void;
}

// 判断是否为秒杀商品
const isSeckillProduct = (product: Product | SeckillProduct): product is SeckillProduct => {
  return 'seckillPrice' in product && 'startTime' in product;
};

// 内部组件
const ProductCardInner: React.FC<ProductCardProps> = ({
  product,
  showAddButton = true,
  className = '',
  onAddToCart,
}) => {
  const addItem = useCartStore(state => state.addItem);
  const isSeckill = isSeckillProduct(product);
  
  const handleAddToCart = () => {
    if (onAddToCart) {
      onAddToCart(product, 1);
    } else {
      addItem(product as Product, 1, isSeckill, isSeckill ? product.seckillPrice : undefined);
    }
  };

  const isOutOfStock = product.stock <= 0;
  
  // 获取显示价格
  const displayPrice = isSeckill ? product.seckillPrice : product.price;
  const originalPrice = isSeckill ? product.price : null;
  
  // 秒杀状态
  const getSeckillStatus = () => {
    if (!isSeckill) return null;
    const now = Date.now();
    const startTime = typeof product.startTime === 'number' ? product.startTime : now;
    const endTime = typeof product.endTime === 'number' ? product.endTime : now;
    
    if (now < startTime) return 'upcoming';
    if (now >= startTime && now <= endTime) return 'ongoing';
    return 'ended';
  };
  
  const seckillStatus = getSeckillStatus();

  return (
    <div className={`bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md hover:scale-[1.02] transition-all duration-200 ${className}`}>
      {/* 商品图片 */}
      <div className="relative aspect-square bg-gray-100">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover"
        />
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-medium text-lg">已售罄</span>
          </div>
        )}
        
        {/* 分类标签 */}
        <span className="absolute top-2 left-2 bg-sky-500 text-white text-xs px-2 py-1 rounded-full">
          {product.category}
        </span>
        
        {/* 秒杀标签 */}
        {isSeckill && seckillStatus === 'ongoing' && (
          <div className="absolute top-2 right-2 bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
            <Clock size={12} />
            <span>限时秒杀</span>
          </div>
        )}
        
        {isSeckill && seckillStatus === 'upcoming' && (
          <div className="absolute top-2 right-2 bg-gray-700 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
            <Clock size={12} />
            <span>即将开始</span>
          </div>
        )}
      </div>

      {/* 商品信息 */}
      <div className="p-3">
        <h3 className="font-medium text-gray-900 truncate mb-1">{product.name}</h3>
        
        {product.description && (
          <p className="text-xs text-gray-500 truncate mb-2">{product.description}</p>
        )}

        <div className="flex items-center justify-between">
          {/* 价格 */}
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-red-500">¥{displayPrice}</span>
            {originalPrice && (
              <span className="text-xs text-gray-400 line-through">¥{originalPrice}</span>
            )}
          </div>

          {/* 库存 */}
          <span className="text-xs text-gray-500">库存: {product.stock}</span>
        </div>

        {/* 添加购物车按钮 */}
        {showAddButton && (
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock || seckillStatus === 'ended'}
            className={`mt-3 w-full py-2 rounded-lg flex items-center justify-center gap-2 transition-colors ${
              isOutOfStock || seckillStatus === 'ended'
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : isSeckill && seckillStatus === 'ongoing'
                ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white hover:from-red-600 hover:to-orange-600'
                : isSeckill && seckillStatus === 'upcoming'
                ? 'bg-gray-200 text-gray-500'
                : 'bg-sky-500 text-white hover:bg-sky-600'
            }`}
          >
            <ShoppingCart size={16} />
            <span className="text-sm">
              {seckillStatus === 'ended' 
                ? '已结束' 
                : seckillStatus === 'upcoming' 
                ? '即将开始'
                : isOutOfStock 
                ? '已售罄' 
                : isSeckill && seckillStatus === 'ongoing'
                ? '立即抢购'
                : '加入购物车'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};

// 使用React.memo优化，避免不必要的重渲染
const ProductCard = memo(ProductCardInner);

export default ProductCard;
