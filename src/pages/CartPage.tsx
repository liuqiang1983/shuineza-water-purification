import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, Minus, Plus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCartStore } from '../stores/cartStore';
import { useAuth } from '../hooks/useAuth';

const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    getTotal,
    getItemCount,
  } = useCartStore();

  const total = getTotal();
  const count = getItemCount();

  const handleCheckout = () => {
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }
    if (count > 0) {
      navigate('/checkout');
    }
  };

  if (count === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Header */}
        <header className="bg-white shadow-sm sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-6 h-6 text-sky-500" />
              <h1 className="text-lg font-bold text-gray-900">购物车</h1>
            </div>
          </div>
        </header>

        {/* Empty State */}
        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <ShoppingBag className="w-12 h-12 text-gray-300" />
          </div>
          <p className="text-gray-500 mb-2">购物车空空如也</p>
          <p className="text-sm text-gray-400 mb-6">快去挑选心仪的商品吧</p>
          <Link
            to="/"
            className="px-6 py-3 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
          >
            去逛逛
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-6 h-6 text-sky-500" />
              <h1 className="text-lg font-bold text-gray-900">购物车</h1>
              <span className="text-sm text-gray-500">({count}件)</span>
            </div>
            <button
              onClick={clearCart}
              className="text-sm text-gray-500 hover:text-red-500 transition-colors"
            >
              清空
            </button>
          </div>
        </div>
      </header>

      {/* Cart Items */}
      <div className="max-w-4xl mx-auto px-4 py-4 space-y-3">
        {items.map((item) => {
          const price = item.isSeckill && item.seckillPrice
            ? item.seckillPrice
            : item.product.price;
          const itemTotal = price * item.quantity;

          return (
            <div
              key={`${item.product.id}-${item.isSeckill ? 'seckill' : 'normal'}`}
              className="bg-white rounded-xl shadow-sm p-4"
            >
              <div className="flex gap-4">
                {/* 商品图片 */}
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  loading="lazy"
                  className="w-20 h-20 rounded-lg object-cover bg-gray-100 flex-shrink-0"
                />

                {/* 商品信息 */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-medium text-gray-900 truncate flex-1">
                      {item.product.name}
                    </h3>
                    <button
                      onClick={() => removeItem(item.product.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors ml-2"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  {/* 秒杀标签 */}
                  {item.isSeckill && (
                    <span className="inline-block px-2 py-0.5 bg-red-50 text-red-500 text-xs rounded-full mb-2">
                      秒杀商品
                    </span>
                  )}

                  <div className="flex items-center justify-between mt-2">
                    {/* 价格 */}
                    <div className="flex items-baseline gap-1">
                      <span className="text-red-500 font-bold">¥{price}</span>
                      {item.isSeckill && item.product.price > price && (
                        <span className="text-xs text-gray-400 line-through">
                          ¥{item.product.price}
                        </span>
                      )}
                    </div>

                    {/* 数量控制 */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className={`w-7 h-7 rounded-full flex items-center justify-center ${
                          item.quantity <= 1
                            ? 'bg-gray-100 text-gray-300'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-6 text-center font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        disabled={item.isSeckill || item.quantity >= item.product.stock}
                        className={`w-7 h-7 rounded-full flex items-center justify-center ${
                          item.isSeckill || item.quantity >= item.product.stock
                            ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  {/* 小计 */}
                  <div className="text-right mt-2">
                    <span className="text-xs text-gray-500">小计: </span>
                    <span className="text-sm font-bold text-gray-900">¥{itemTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 底部结算栏 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-lg z-20">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-sm text-gray-500">合计:</span>
                <span className="text-2xl font-bold text-red-500">¥{total.toFixed(2)}</span>
              </div>
              {!isLoggedIn && (
                <p className="text-xs text-amber-500">登录后可结算</p>
              )}
            </div>
            <button
              onClick={handleCheckout}
              className="flex items-center gap-2 px-6 py-3 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
            >
              <span>去结算</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
