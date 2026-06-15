import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PointsTransaction, RedemptionRecord } from '../types';

interface PointsState {
  points: number;
  transactions: PointsTransaction[];
  redemptions: RedemptionRecord[];
  earnPoints: (amount: number, reason: string) => void;
  redeemPoints: (amount: number) => boolean;
  getTransactions: () => PointsTransaction[];
  getRedemptions: () => RedemptionRecord[];
  addRedemption: (record: RedemptionRecord) => void;
  initPoints: (userId: string) => void;
}

// 生成唯一ID
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export const usePointsStore = create<PointsState>()(
  persist(
    (set, get) => ({
      points: 100, // 新用户默认100积分
      transactions: [],
      redemptions: [],

      earnPoints: (amount: number, reason: string) => {
        const transaction: PointsTransaction = {
          id: generateId(),
          type: 'earn',
          amount,
          reason,
          time: Date.now(),
        };
        set((state) => ({
          points: state.points + amount,
          transactions: [transaction, ...state.transactions],
        }));
        
        // 触发积分变动通知
        window.dispatchEvent(new CustomEvent('notification', {
          detail: { message: `积分+${amount}！`, type: 'success' }
        }));
      },

      redeemPoints: (amount: number) => {
        // 第一重校验：扣减前检查积分
        const currentPoints = get().points;
        if (currentPoints < amount) {
          return false;
        }
        
        if (amount <= 0) {
          return false;
        }
        
        // 执行扣减
        let deducted = false;
        set((state) => {
          if (state.points >= amount) {
            deducted = true;
            return { points: state.points - amount };
          }
          return state;
        });
        
        if (!deducted) {
          return false;
        }
        
        // 第二重校验：扣减后验证积分>=0，否则回滚
        if (get().points < 0) {
          set({ points: currentPoints });
          return false;
        }
        
        return true;
      },

      getTransactions: () => get().transactions,

      getRedemptions: () => get().redemptions,

      addRedemption: (record: RedemptionRecord) => {
        // 添加积分流水记录
        const transaction: PointsTransaction = {
          id: generateId(),
          type: 'redeem',
          amount: -record.points,
          reason: `兑换 ${record.giftName}`,
          time: record.time,
        };
        set((state) => ({
          redemptions: [record, ...state.redemptions],
          transactions: [transaction, ...state.transactions],
        }));
      },

      initPoints: (userId: string) => {
        // 检查是否是新用户（没有流水记录）
        const transactions = get().transactions;
        if (transactions.length === 0) {
          // 新用户赠送100积分
          get().earnPoints(100, '新用户注册赠送');
        }
      },
    }),
    {
      name: 'water-nezha-points',
    }
  )
);
