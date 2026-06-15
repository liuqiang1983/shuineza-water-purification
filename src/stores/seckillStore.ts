import { create } from 'zustand';
import type { SeckillProduct, SeckillRecord, User, Reminder, SeckillSession } from '../types';
import { seckillProducts as initialProducts, seckillSessions as initialSessions } from '../data/mockData';

interface SeckillState {
  products: SeckillProduct[];
  sessions: SeckillSession[];
  purchaseRecords: SeckillRecord[];
  reminders: Reminder[];
  currentUser: User;
  
  // Actions
  updateProductStatus: (productId: string, status: SeckillProduct['status']) => void;
  decreaseStock: (productId: string) => boolean;
  purchaseProduct: (productId: string) => { success: boolean; message: string };
  recordPurchase: (productId: string) => void; // 新增：记录购买（用于订单完成后同步）
  hasPurchased: (productId: string) => boolean;
  checkAndUpdateStatus: () => void;
  
  // Reminder Actions
  setReminder: (sessionId: string) => void;
  hasReminder: (sessionId: string) => boolean;
  removeReminder: (sessionId: string) => void;
  
  // Session Actions
  getCurrentSession: () => SeckillSession | undefined;
  getNextSession: () => SeckillSession | undefined;
  updateSessionStatus: () => void;
  getProductsBySession: (sessionId: string) => SeckillProduct[];
}

// 模拟当前用户
const mockUser: User = {
  id: 'user-001',
  name: '张先生',
  email: 'zhang@example.com',
  phone: '138****8888',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
  createdAt: Date.now()
};

export const useSeckillStore = create<SeckillState>((set, get) => ({
  products: initialProducts,
  sessions: initialSessions,
  purchaseRecords: [],
  reminders: [],
  currentUser: mockUser,

  updateProductStatus: (productId, status) => {
    set((state) => ({
      products: state.products.map((p) =>
        p.id === productId ? { ...p, status } : p
      )
    }));
  },

  decreaseStock: (productId) => {
    const product = get().products.find((p) => p.id === productId);
    if (!product || product.stock <= 0) return false;
    
    // 扣减前双重校验
    const currentStock = product.stock;
    if (currentStock <= 0) return false;
    
    set((state) => {
      const targetProduct = state.products.find((p) => p.id === productId);
      // 扣减时再次校验（防止并发）
      if (!targetProduct || targetProduct.stock <= 0) return state;
      
      const newStock = targetProduct.stock - 1;
      // 扣减后验证>=0
      if (newStock < 0) return state;
      
      return {
        products: state.products.map((p) =>
          p.id === productId ? { ...p, stock: newStock } : p
        )
      };
    });
    
    // 验证扣减结果
    const updatedProduct = get().products.find((p) => p.id === productId);
    return updatedProduct !== undefined && updatedProduct.stock >= 0;
  },

  purchaseProduct: (productId) => {
    const { hasPurchased, products } = get();
    const product = products.find((p) => p.id === productId);
    
    if (!product) {
      return { success: false, message: '商品不存在' };
    }
    
    if (product.status !== 'ongoing') {
      return { success: false, message: '秒杀未开始或已结束' };
    }
    
    if (hasPurchased(productId)) {
      return { success: false, message: '您已购买过此商品，每人限购1件' };
    }
    
    // 第一重校验：扣减前检查库存
    if (product.stock <= 0) {
      get().updateProductStatus(productId, 'soldout');
      return { success: false, message: '商品已售罄' };
    }
    
    // 第二重校验：原子性扣减
    let stockDecreased = false;
    set((state) => {
      const targetProduct = state.products.find((p) => p.id === productId);
      if (!targetProduct || targetProduct.stock <= 0) {
        return state;
      }
      
      stockDecreased = true;
      const newStock = targetProduct.stock - 1;
      
      return {
        products: state.products.map((p) =>
          p.id === productId ? { ...p, stock: newStock, status: newStock <= 0 ? 'soldout' : p.status } : p
        )
      };
    });
    
    if (!stockDecreased) {
      return { success: false, message: '抢购失败，库存不足' };
    }
    
    // 第三重校验：扣减后验证库存>=0
    const updatedProduct = get().products.find((p) => p.id === productId);
    if (!updatedProduct || updatedProduct.stock < 0) {
      // 回滚
      set((state) => ({
        products: state.products.map((p) =>
          p.id === productId ? { ...p, stock: 0, status: 'soldout' } : p
        )
      }));
      return { success: false, message: '抢购失败，库存不足' };
    }
    
    // 记录购买
    set((state) => ({
      purchaseRecords: [
        ...state.purchaseRecords,
        {
          productId,
          userId: state.currentUser.id,
          purchaseTime: new Date()
        }
      ]
    }));
    
    return { success: true, message: '抢购成功！' };
  },

  hasPurchased: (productId) => {
    const { purchaseRecords, currentUser } = get();
    return purchaseRecords.some(
      (r) => r.productId === productId && r.userId === currentUser.id
    );
  },

  recordPurchase: (productId) => {
    const { purchaseRecords, currentUser, products } = get();
    // 检查是否已记录过
    if (purchaseRecords.some(r => r.productId === productId && r.userId === currentUser.id)) {
      return;
    }
    // 添加购买记录
    set((state) => ({
      purchaseRecords: [
        ...state.purchaseRecords,
        {
          productId,
          userId: state.currentUser.id,
          purchaseTime: new Date()
        }
      ]
    }));
    // 减少库存
    const product = products.find(p => p.id === productId);
    if (product && product.stock > 0) {
      set((state) => ({
        products: state.products.map((p) =>
          p.id === productId ? { ...p, stock: p.stock - 1 } : p
        )
      }));
    }
  },

  checkAndUpdateStatus: () => {
    const now = Date.now();
    set((state) => ({
      products: state.products.map((product) => {
        if (product.status === 'soldout') return product;
        
        if (now < product.startTime) {
          return { ...product, status: 'upcoming' };
        } else if (now >= product.startTime && now < product.endTime && product.stock > 0) {
          return { ...product, status: 'ongoing' };
        } else if (product.stock <= 0) {
          return { ...product, status: 'soldout' };
        } else if (now >= product.endTime) {
          return { ...product, status: 'ended' };
        }
        return product;
      })
    }));
  },

  // Reminder Actions
  setReminder: (sessionId) => {
    const { currentUser, reminders } = get();
    if (!reminders.some(r => r.sessionId === sessionId && r.userId === currentUser.id)) {
      set((state) => ({
        reminders: [
          ...state.reminders,
          {
            sessionId,
            userId: state.currentUser.id,
            createdAt: new Date()
          }
        ]
      }));
    }
  },

  hasReminder: (sessionId) => {
    const { reminders, currentUser } = get();
    return reminders.some(r => r.sessionId === sessionId && r.userId === currentUser.id);
  },

  removeReminder: (sessionId) => {
    const { currentUser } = get();
    set((state) => ({
      reminders: state.reminders.filter(
        r => !(r.sessionId === sessionId && r.userId === currentUser.id)
      )
    }));
  },

  // Session Actions
  getCurrentSession: () => {
    const { sessions } = get();
    return sessions.find(s => s.status === 'ongoing');
  },

  getNextSession: () => {
    const { sessions } = get();
    const upcomingSessions = sessions.filter(s => s.status === 'upcoming');
    return upcomingSessions[0];
  },

  updateSessionStatus: () => {
    const now = new Date();
    const currentHour = now.getHours();
    set((state) => ({
      sessions: state.sessions.map((session) => {
        if (currentHour >= session.startTime && currentHour < session.endTime) {
          return { ...session, status: 'ongoing' };
        } else if (currentHour < session.startTime) {
          return { ...session, status: 'upcoming' };
        } else {
          return { ...session, status: 'ended' };
        }
      })
    }));
  },

  getProductsBySession: (sessionId) => {
    const { products } = get();
    return products.filter(p => p.sessionId === sessionId);
  }
}));
