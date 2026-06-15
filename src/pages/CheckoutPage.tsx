import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, User, Phone, CreditCard, ChevronRight, CheckCircle, ArrowLeft } from 'lucide-react';
import { useCartStore } from '../stores/cartStore';
import { useUserStore } from '../stores/userStore';
import { useOrderStore } from '../stores/orderStore';
import { useSeckillStore } from '../stores/seckillStore';

const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const currentUser = useUserStore(state => state.currentUser);
  const { items, getTotal, clearCart, markSeckillPurchased } = useCartStore();
  const createOrder = useOrderStore(state => state.createOrder);
  const recordSeckillPurchase = useSeckillStore(state => state.recordPurchase);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    address: '',
    contactName: currentUser?.name || '',
    contactPhone: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const total = getTotal();
  const freight = total >= 99 ? 0 : 10; // 满99免运费，否则运费10元
  const finalTotal = total + freight;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.address.trim()) {
      newErrors.address = '请输入收货地址';
    }
    if (!formData.contactName.trim()) {
      newErrors.contactName = '请输入收货人姓名';
    }
    if (!formData.contactPhone.trim()) {
      newErrors.contactPhone = '请输入联系电话';
    } else if (!/^1\d{10}$/.test(formData.contactPhone)) {
      newErrors.contactPhone = '请输入有效的手机号';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm() || !currentUser) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // 模拟网络延迟
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 创建订单
      const order = createOrder(
        currentUser.id,
        items,
        formData.address,
        formData.contactName,
        formData.contactPhone
      );

      // 检查订单创建是否成功
      if (!order) {
        throw new Error('订单创建失败，请稍后重试');
      }

      // 标记秒杀商品已购买（同时同步seckillStore的购买记录）
      items.forEach(item => {
        if (item.isSeckill) {
          markSeckillPurchased(item.product.id);
          recordSeckillPurchase(item.product.id); // 同步seckillStore记录
        }
      });

      // 清空购物车
      clearCart();

      // 重置提交状态（防止导航失败时按钮卡住）
      setIsSubmitting(false);

      // 跳转到订单详情
      navigate(`/orders/${order.id}`);
    } catch (error) {
      console.error('订单提交失败:', error);
      setSubmitError(error instanceof Error ? error.message : '订单提交失败，请稍后重试');
      setIsSubmitting(false);
    }
  };

  if (!currentUser) {
    navigate('/login');
    return null;
  }

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="text-gray-600 hover:text-gray-900">
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-lg font-bold text-gray-900">确认订单</h1>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-4 space-y-4">
        {/* 错误提示 */}
        {submitError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
              <span className="text-red-500 text-lg">!</span>
            </div>
            <p className="text-red-600 text-sm">{submitError}</p>
          </div>
        )}

        {/* 收货地址 */}
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center gap-3 mb-3">
            <MapPin className="w-5 h-5 text-sky-500" />
            <h2 className="font-medium text-gray-900">收货地址</h2>
          </div>
          <div className="space-y-3">
            <div>
              <input
                type="text"
                name="address"
                autoComplete="street-address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="请输入详细收货地址"
                className={`w-full px-4 py-3 border rounded-lg outline-none transition-colors min-h-[44px] ${
                  errors.address
                    ? 'border-red-300 focus:ring-2 focus:ring-red-200'
                    : 'border-gray-200 focus:ring-2 focus:ring-sky-500'
                }`}
              />
              {errors.address && (
                <p className="text-red-500 text-xs mt-1">{errors.address}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    name="contactName"
                    autoComplete="name"
                    value={formData.contactName}
                    onChange={handleInputChange}
                    placeholder="收货人"
                    className={`w-full pl-9 pr-4 py-3 border rounded-lg outline-none transition-colors min-h-[44px] ${
                      errors.contactName
                        ? 'border-red-300 focus:ring-2 focus:ring-red-200'
                        : 'border-gray-200 focus:ring-2 focus:ring-sky-500'
                    }`}
                  />
                </div>
                {errors.contactName && (
                  <p className="text-red-500 text-xs mt-1">{errors.contactName}</p>
                )}
              </div>
              <div>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="tel"
                    name="contactPhone"
                    autoComplete="tel"
                    inputMode="tel"
                    value={formData.contactPhone}
                    onChange={handleInputChange}
                    placeholder="联系电话"
                    className={`w-full pl-9 pr-4 py-3 border rounded-lg outline-none transition-colors min-h-[44px] ${
                      errors.contactPhone
                        ? 'border-red-300 focus:ring-2 focus:ring-red-200'
                        : 'border-gray-200 focus:ring-2 focus:ring-sky-500'
                    }`}
                  />
                </div>
                {errors.contactPhone && (
                  <p className="text-red-500 text-xs mt-1">{errors.contactPhone}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 商品列表 */}
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-medium text-gray-900">商品清单</h2>
            <span className="text-sm text-gray-500">{items.length}件商品</span>
          </div>
          <div className="space-y-3">
            {items.map((item) => {
              const price = item.isSeckill && 'seckillPrice' in item.product
                ? item.product.seckillPrice
                : item.product.price;
              return (
                <div key={item.product.id} className="flex items-center gap-3">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    loading="lazy"
                    className="w-16 h-16 rounded-lg object-cover bg-gray-100"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {item.product.name}
                    </p>
                    {item.isSeckill && (
                      <span className="inline-block px-1.5 py-0.5 bg-red-50 text-red-500 text-xs rounded mt-0.5">
                        秒杀
                      </span>
                    )}
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm text-red-500">¥{price}</span>
                      <span className="text-xs text-gray-500">x{item.quantity}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 支付方式 */}
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CreditCard className="w-5 h-5 text-sky-500" />
              <span className="font-medium text-gray-900">支付方式</span>
            </div>
            <div className="flex items-center gap-2 text-gray-500">
              <span className="text-sm">微信支付</span>
              <ChevronRight size={16} />
            </div>
          </div>
        </div>

        {/* 订单备注 */}
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center gap-3 mb-3">
            <h2 className="font-medium text-gray-900">订单备注</h2>
          </div>
          <textarea
            placeholder="选填，如有特殊要求请备注"
            className="w-full px-4 py-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-sky-500 resize-none"
            rows={2}
          />
        </div>
      </div>

      {/* 底部提交栏 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-lg z-20">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-500 mb-1">
                <span>商品总额: ¥{total.toFixed(2)}</span>
                <span className="mx-2">|</span>
                <span>运费: {freight === 0 ? <span className="text-emerald-500">免运费</span> : `¥${freight.toFixed(2)}`}</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-sm text-gray-500">应付金额:</span>
                <span className="text-2xl font-bold text-red-500">¥{finalTotal.toFixed(2)}</span>
              </div>
            </div>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className={`flex items-center gap-2 px-8 py-3 rounded-lg text-white font-medium transition-colors ${
                isSubmitting
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-sky-500 hover:bg-sky-600'
              }`}
            >
              {isSubmitting ? (
                <>
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  <span>提交中...</span>
                </>
              ) : (
                <>
                  <CheckCircle size={18} />
                  <span>提交订单</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
