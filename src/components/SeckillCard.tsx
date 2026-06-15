import React, { useState, memo } from 'react';
import { Timer, Flame, Package, CheckCircle, Clock, ShoppingCart } from 'lucide-react';
import { useSeckillStore } from '../stores/seckillStore';
import { useCartStore } from '../stores/cartStore';
import { useCountdown, formatTime } from '../hooks/useCountdown';
import type { SeckillProduct } from '../types';

interface SeckillCardProps {
  product: SeckillProduct;
  onPurchase?: (product: SeckillProduct) => void;
}

function CountdownDisplay({ targetDate, isStarted }: { targetDate: Date; isStarted: boolean }) {
  const timeLeft = useCountdown(targetDate);
  
  return (
    <div className="flex items-center space-x-1">
      <Clock className="w-4 h-4 text-gray-500" />
      <div className="flex items-center space-x-1 text-sm">
        <span className="bg-gray-800 text-white px-1.5 py-0.5 rounded text-xs font-mono">
          {formatTime(timeLeft.hours)}
        </span>
        <span className="text-gray-500">:</span>
        <span className="bg-gray-800 text-white px-1.5 py-0.5 rounded text-xs font-mono">
          {formatTime(timeLeft.minutes)}
        </span>
        <span className="text-gray-500">:</span>
        <span className="bg-gray-800 text-white px-1.5 py-0.5 rounded text-xs font-mono">
          {formatTime(timeLeft.seconds)}
        </span>
        <span className="text-gray-500 text-xs ml-1">
          {isStarted ? '后结束' : '后开始'}
        </span>
      </div>
    </div>
  );
}

function StockProgress({ stock, totalStock }: { stock: number; totalStock: number }) {
  const percentage = ((totalStock - stock) / totalStock) * 100;
  
  return (
    <div className="mt-2">
      <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
        <span className="flex items-center">
          <Package className="w-3 h-3 mr-1" />
          剩余 {stock} 件
        </span>
        <span>已抢 {totalStock - stock} 件</span>
      </div>
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-red-500 to-orange-400 transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

// 内部组件
function SeckillCardInner({ product, onPurchase }: SeckillCardProps) {
  const { hasPurchased } = useSeckillStore();
  const { items, isSeckillPurchased } = useCartStore();
  const [showSuccess, setShowSuccess] = useState(false);
  
  // 检查是否已购买（包括seckillStore记录 + cartStore记录 + 购物车内已有）
  const purchased = hasPurchased(product.id) || isSeckillPurchased(product.id);
  const inCart = items.some(item => item.productId === product.id && item.isSeckill);

  const handlePurchase = async () => {
    if (purchased || inCart) return;
    
    // 调用父组件传递的回调，将商品加入购物车
    onPurchase?.(product);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const getButtonConfig = () => {
    switch (product.status) {
      case 'upcoming':
        return {
          text: '即将开始',
          className: 'bg-gray-300 text-gray-600 cursor-not-allowed',
          disabled: true,
          icon: Clock
        };
      case 'ongoing':
        if (purchased) {
          return {
            text: '已购买',
            className: 'bg-emerald-500 text-white cursor-default',
            disabled: true,
            icon: CheckCircle
          };
        }
        if (inCart) {
          return {
            text: '已在购物车',
            className: 'bg-sky-500 text-white cursor-default',
            disabled: true,
            icon: ShoppingCart
          };
        }
        return {
          text: '立即抢购',
          className: 'bg-gradient-to-r from-red-500 to-orange-500 text-white hover:from-red-600 hover:to-orange-600 active:scale-95',
          disabled: false,
          icon: Flame
        };
      case 'soldout':
        return {
          text: '已售罄',
          className: 'bg-gray-300 text-gray-500 cursor-not-allowed',
          disabled: true,
          icon: Package
        };
      case 'ended':
        return {
          text: '已结束',
          className: 'bg-gray-300 text-gray-500 cursor-not-allowed',
          disabled: true,
          icon: Timer
        };
      default:
        return {
          text: '立即抢购',
          className: 'bg-gradient-to-r from-red-500 to-orange-500 text-white',
          disabled: false,
          icon: Flame
        };
    }
  };

  const buttonConfig = getButtonConfig();
  const ButtonIcon = buttonConfig.icon;

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      {/* Image */}
      <div className="relative aspect-[4/3]">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover"
        />
        {/* Status Badge */}
        {product.status === 'ongoing' && (
          <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full flex items-center">
            <Flame className="w-3 h-3 mr-1" />
            秒杀中
          </div>
        )}
        {product.status === 'upcoming' && (
          <div className="absolute top-2 left-2 bg-sky-500 text-white text-xs px-2 py-1 rounded-full flex items-center">
            <Clock className="w-3 h-3 mr-1" />
            即将开始
          </div>
        )}
        {product.status === 'soldout' && (
          <div className="absolute top-2 left-2 bg-gray-500 text-white text-xs px-2 py-1 rounded-full">
            已售罄
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 relative">
        <h3 className="font-semibold text-gray-800 text-lg mb-1">{product.name}</h3>
        <p className="text-gray-500 text-sm mb-3 line-clamp-2">{product.description}</p>

        {/* Price */}
        <div className="flex items-baseline space-x-2 mb-3">
          <span className="text-2xl font-bold text-red-500">¥{product.seckillPrice}</span>
          <span className="text-sm text-gray-400 line-through">¥{product.originalPrice ?? product.price}</span>
          <span className="text-xs text-red-500 bg-red-50 px-1.5 py-0.5 rounded">
            省¥{(product.originalPrice ?? product.price) - product.seckillPrice}
          </span>
        </div>

        {/* Countdown */}
        {(product.status === 'ongoing' || product.status === 'upcoming') && (
          <div className="mb-3">
            <CountdownDisplay
              targetDate={new Date(product.status === 'ongoing' ? product.endTime : product.startTime)}
              isStarted={product.status === 'ongoing'}
            />
          </div>
        )}

        {/* Stock Progress */}
        {product.status === 'ongoing' && (
          <StockProgress stock={product.stock} totalStock={product.totalStock ?? product.stock} />
        )}

        {/* Action Button */}
        <button
          onClick={handlePurchase}
          disabled={buttonConfig.disabled}
          className={`w-full mt-4 py-3 rounded-lg font-semibold flex items-center justify-center space-x-2 transition-all ${buttonConfig.className}`}
        >
          <ButtonIcon className="w-5 h-5" />
          <span>{buttonConfig.text}</span>
        </button>

        {/* Success Message */}
        {showSuccess && (
          <div className="absolute inset-0 bg-white/90 flex items-center justify-center">
            <div className="text-center">
              <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-2" />
              <p className="text-emerald-600 font-semibold">已加入购物车！</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// 使用React.memo优化，避免不必要的重渲染
export const SeckillCard = memo(SeckillCardInner);
