import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product, SeckillProduct, CartItem } from '../types';

interface CartState {
  items: CartItem[];
  seckillPurchased: Set<string>; // 已购买的秒杀商品ID，用于限购
  
  // 添加商品到购物车
  addItem: (product: Product | SeckillProduct, quantity?: number, isSeckill?: boolean, seckillPrice?: number) => void;
  
  // 移除购物车商品
  removeItem: (productId: string) => void;
  
  // 更新商品数量
  updateQuantity: (productId: string, quantity: number) => void;
  
  // 清空购物车
  clearCart: () => void;
  
  // 获取总价
  getTotal: () => number;
  
  // 获取商品总数
  getItemCount: () => number;
  
  // 标记秒杀商品已购买
  markSeckillPurchased: (productId: string) => void;
  
  // 检查秒杀商品是否已购买
  isSeckillPurchased: (productId: string) => boolean;
  
  // 检查是否可以购买秒杀商品
  canBuySeckill: (productId: string) => boolean;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      seckillPurchased: new Set<string>(),
      
      addItem: (product: Product | SeckillProduct, quantity = 1, isSeckill = false, seckillPrice?: number) => {
        const { items, seckillPurchased } = get();
        
        // 秒杀商品限购逻辑：每人限购1件
        if (isSeckill) {
          // 检查是否已购买过该秒杀商品
          if (seckillPurchased.has(product.id)) {
            console.log('该秒杀商品已购买过，限购1件');
            return;
          }
          // 检查购物车中是否已有该秒杀商品
          const existingItem = items.find(item => item.productId === product.id && item.isSeckill);
          if (existingItem) {
            console.log('购物车中已有该秒杀商品，限购1件');
            return;
          }
        }
        
        const existingItemIndex = items.findIndex(
          item => item.productId === product.id && item.isSeckill === isSeckill
        );
        
        if (existingItemIndex >= 0) {
          // 已存在该商品，更新数量
          const newItems = [...items];
          const existingItem = newItems[existingItemIndex];
          const newQuantity = isSeckill ? 1 : existingItem.quantity + quantity; // 秒杀商品只能买1件
          newItems[existingItemIndex] = {
            ...existingItem,
            quantity: Math.min(newQuantity, product.stock), // 不能超过库存
          };
          set({ items: newItems });
        } else {
          // 新商品，添加到购物车
          // 获取库存：秒杀商品用seckillStock或stock，普通商品用stock
          let stock = 999;
          if ('seckillStock' in product && typeof product.seckillStock === 'number') {
            stock = product.seckillStock;
          } else if ('stock' in product && typeof product.stock === 'number') {
            stock = product.stock;
          }
          
          // 获取价格：秒杀商品用seckillPrice，普通商品用price
          let price = product.price;
          if ('seckillPrice' in product && typeof product.seckillPrice === 'number') {
            price = product.seckillPrice;
          }
          
          const newItem: CartItem = {
            productId: product.id,
            product,
            quantity: isSeckill ? 1 : Math.min(quantity, stock),
            isSeckill,
            seckillPrice: isSeckill ? (seckillPrice ?? price) : undefined,
          };
          set({ items: [...items, newItem] });
        }
      },
      
      removeItem: (productId: string) => {
        set(state => ({
          items: state.items.filter(item => item.productId !== productId),
        }));
      },
      
      updateQuantity: (productId: string, quantity: number) => {
        set(state => {
          const newItems = state.items.map(item => {
            if (item.productId === productId) {
              // 秒杀商品只能买1件
              const maxQuantity = item.isSeckill ? 1 : item.product.stock;
              return {
                ...item,
                quantity: Math.max(1, Math.min(quantity, maxQuantity)),
              };
            }
            return item;
          });
          return { items: newItems };
        });
      },
      
      clearCart: () => {
        set({ items: [] });
      },
      
      getTotal: () => {
        const { items } = get();
        return items.reduce((total, item) => {
          const price = item.isSeckill && item.seckillPrice 
            ? item.seckillPrice 
            : item.product.price;
          return total + price * item.quantity;
        }, 0);
      },
      
      getItemCount: () => {
        const { items } = get();
        return items.reduce((count, item) => count + item.quantity, 0);
      },
      
      markSeckillPurchased: (productId: string) => {
        set(state => {
          const newSet = new Set(state.seckillPurchased);
          newSet.add(productId);
          return { seckillPurchased: newSet };
        });
      },
      
      isSeckillPurchased: (productId: string) => {
        return get().seckillPurchased.has(productId);
      },
      
      canBuySeckill: (productId: string) => {
        const { seckillPurchased, items } = get();
        // 未购买过且购物车中也没有
        return !seckillPurchased.has(productId) && 
               !items.some(item => item.productId === productId && item.isSeckill);
      },
    }),
    {
      name: 'water-nezha-cart',
      // 自定义序列化以支持 Set
      storage: {
        getItem: (name) => {
          const str = localStorage.getItem(name);
          if (!str) return null;
          const data = JSON.parse(str);
          return {
            ...data,
            state: {
              ...data.state,
              seckillPurchased: new Set(data.state.seckillPurchased || []),
            },
          };
        },
        setItem: (name, value) => {
          const data = {
            ...value,
            state: {
              ...value.state,
              seckillPurchased: Array.from(value.state.seckillPurchased),
            },
          };
          localStorage.setItem(name, JSON.stringify(data));
        },
        removeItem: (name) => localStorage.removeItem(name),
      },
    }
  )
);
