import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Order, OrderItem, CartItem, SeckillProduct } from '../types';

interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  
  // 创建订单
  createOrder: (
    userId: string,
    items: CartItem[],
    address: string,
    contactName: string,
    contactPhone: string
  ) => Order;
  
  // 获取用户订单
  getUserOrders: (userId: string) => Order[];
  
  // 获取订单详情
  getOrderById: (orderId: string) => Order | undefined;
  
  // 更新订单状态
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  
  // 取消订单
  cancelOrder: (orderId: string) => void;
  
  // 支付订单（模拟支付）
  payOrder: (orderId: string) => Promise<boolean>;
  
  // 发货
  shipOrder: (orderId: string) => boolean;
  
  // 完成订单
  completeOrder: (orderId: string) => boolean;
  
  // 设置当前订单
  setCurrentOrder: (order: Order | null) => void;
}

// 生成订单号
const generateOrderNo = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
  return `WN${year}${month}${day}${random}`;
};

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: [],
      currentOrder: null,
      
      createOrder: (userId: string, cartItems: CartItem[], address: string, contactName: string, contactPhone: string) => {
        const orderItems: OrderItem[] = cartItems.map(item => {
          const seckillProduct = item.isSeckill ? item.product as SeckillProduct : null;
          const price = seckillProduct ? seckillProduct.seckillPrice : item.product.price;
          return {
            productId: item.product.id,
            name: item.product.name,
            productName: item.product.name,
            image: item.product.image,
            productImage: item.product.image,
            price,
            quantity: item.quantity,
            subtotal: price * item.quantity,
          };
        });
        
        const totalAmount = orderItems.reduce(
          (sum, item) => sum + item.subtotal,
          0
        );
        
        const newOrder: Order = {
          id: `order-${Date.now()}`,
          orderNo: generateOrderNo(),
          userId,
          items: orderItems,
          status: 'pending',
          totalAmount,
          freight: 0,
          receiverName: contactName,
          receiverPhone: contactPhone,
          receiverAddress: address,
          createdAt: Date.now(),
          address,
          contactName,
          contactPhone,
        };
        
        set(state => ({
          orders: [newOrder, ...state.orders],
          currentOrder: newOrder,
        }));
        
        // 触发下单成功通知
        window.dispatchEvent(new CustomEvent('notification', {
          detail: { message: '下单成功！', type: 'success' }
        }));
        
        return newOrder;
      },
      
      getUserOrders: (userId: string) => {
        return get().orders.filter(order => order.userId === userId);
      },
      
      getOrderById: (orderId: string) => {
        return get().orders.find(order => order.id === orderId);
      },
      
      updateOrderStatus: (orderId: string, status: Order['status']) => {
        set(state => ({
          orders: state.orders.map(order =>
            order.id === orderId ? { ...order, status } : order
          ),
        }));
      },
      
      cancelOrder: (orderId: string) => {
        set(state => ({
          orders: state.orders.map(order =>
            order.id === orderId && order.status === 'pending'
              ? { ...order, status: 'cancelled' as const }
              : order
          ),
        }));
      },
      
      payOrder: async (orderId: string) => {
        const order = get().getOrderById(orderId);
        if (order && order.status === 'pending') {
          // 模拟1.5秒支付延迟
          await new Promise(resolve => setTimeout(resolve, 1500));
          set(state => ({
            orders: state.orders.map(o =>
              o.id === orderId ? { ...o, status: 'paid' as const, paidAt: Date.now() } : o
            ),
          }));
          
          // 触发支付成功通知
          window.dispatchEvent(new CustomEvent('notification', {
            detail: { message: '支付成功！', type: 'success' }
          }));
          
          return true;
        }
        return false;
      },
      
      shipOrder: (orderId: string) => {
        const order = get().getOrderById(orderId);
        if (order && order.status === 'paid') {
          set(state => ({
            orders: state.orders.map(o =>
              o.id === orderId ? { ...o, status: 'shipped' as const, shippedAt: Date.now() } : o
            ),
          }));
          return true;
        }
        return false;
      },
      
      completeOrder: (orderId: string) => {
        const order = get().getOrderById(orderId);
        if (order && order.status === 'shipped') {
          set(state => ({
            orders: state.orders.map(o =>
              o.id === orderId ? { ...o, status: 'completed' as const, completedAt: Date.now() } : o
            ),
          }));
          return true;
        }
        return false;
      },
      
      setCurrentOrder: (order: Order | null) => {
        set({ currentOrder: order });
      },
    }),
    {
      name: 'water-nezha-orders',
    }
  )
);
