import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, ReferralRecord } from '../types';
import { usePointsStore } from './pointsStore';

interface UserState {
  currentUser: User | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  error: string | null;
  referralRecords: ReferralRecord[];
  
  // 登录
  login: (email: string, password: string) => Promise<boolean>;
  
  // 注册（支持推荐码）
  register: (name: string, email: string, password: string, phone?: string, referralCode?: string) => Promise<boolean>;
  
  // 登出
  logout: () => void;
  
  // 更新用户信息
  updateUser: (updates: Partial<User>) => void;
  
  // 清除错误
  clearError: () => void;
  
  // 获取推荐记录
  getReferralRecords: () => ReferralRecord[];
  
  // 添加推荐记录
  addReferralRecord: (record: ReferralRecord) => void;
}

// 预置测试用户（扩展字段）
interface TestUser {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  avatar: string;
  referralCode: string;
  referredBy?: string;
  createdAt: number;
}

// 生成6位推荐码
const generateReferralCode = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

const TEST_USERS: TestUser[] = [
  {
    id: 'user-1',
    name: '测试用户',
    email: 'test@qq.com',
    password: '123456',
    phone: '13800138000',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=test',
    referralCode: 'TEST01',
    createdAt: Date.now() - 86400000 * 30,
  },
  {
    id: 'user-2',
    name: '水哪吒',
    email: 'admin@waternezha.com',
    password: 'admin123',
    phone: '13900139000',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=nezha',
    referralCode: 'NEZHA1',
    createdAt: Date.now() - 86400000 * 60,
  },
];

// 存储已注册用户到localStorage
const getRegisteredUsers = (): TestUser[] => {
  const stored = localStorage.getItem('water-nezha-users');
  if (stored) {
    return JSON.parse(stored);
  }
  return TEST_USERS;
};

const saveRegisteredUsers = (users: TestUser[]) => {
  localStorage.setItem('water-nezha-users', JSON.stringify(users));
};

// 通过推荐码查找用户
const findUserByReferralCode = (code: string): TestUser | undefined => {
  const users = getRegisteredUsers();
  return users.find(u => u.referralCode === code);
};

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      isLoggedIn: false,
      isLoading: false,
      error: null,
      referralRecords: [],
      
      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        
        // 模拟网络延迟
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const users = getRegisteredUsers();
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
          const { password: _, ...userInfo } = user;
          set({
            currentUser: userInfo as User,
            isLoggedIn: true,
            isLoading: false,
            error: null,
          });
          return true;
        } else {
          set({
            isLoading: false,
            error: '邮箱或密码错误',
          });
          return false;
        }
      },
      
      register: async (name: string, email: string, password: string, phone?: string, referralCode?: string) => {
        set({ isLoading: true, error: null });
        
        // 模拟网络延迟
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const users = getRegisteredUsers();
        
        // 检查邮箱是否已注册
        if (users.some(u => u.email === email)) {
          set({
            isLoading: false,
            error: '该邮箱已被注册',
          });
          return false;
        }
        
        // 生成唯一推荐码
        let newReferralCode = generateReferralCode();
        while (users.some(u => u.referralCode === newReferralCode)) {
          newReferralCode = generateReferralCode();
        }
        
        // 检查推荐码
        let referrer: TestUser | undefined;
        if (referralCode) {
          referrer = findUserByReferralCode(referralCode);
        }
        
        // 创建新用户
        const newUser: TestUser = {
          id: `user-${Date.now()}`,
          name,
          email,
          password,
          phone: phone || '',
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
          referralCode: newReferralCode,
          referredBy: referrer?.id,
          createdAt: Date.now(),
        };
        
        // 保存到用户列表
        saveRegisteredUsers([...users, newUser]);
        
        // 处理推荐奖励
        if (referrer) {
          // 推荐人获得50积分
          const pointsStore = usePointsStore.getState();
          
          // 记录推荐关系
          const referralRecord: ReferralRecord = {
            id: `referral-${Date.now()}`,
            refereeId: newUser.id,
            refereeName: newUser.name,
            time: Date.now(),
            pointsEarned: 50,
          };
          get().addReferralRecord(referralRecord);
          
          // 新用户获得30积分（额外）
          // 注意：新用户默认100积分在pointsStore.initPoints中处理
          // 这里额外赠送30积分作为被推荐奖励
          pointsStore.earnPoints(30, '被推荐注册奖励');
        }
        
        // 自动登录
        const { password: _, referredBy: __, ...userInfo } = newUser;
        set({
          currentUser: {
            ...userInfo,
            referralCode: newUser.referralCode,
            referredBy: newUser.referredBy,
            createdAt: newUser.createdAt,
          } as User,
          isLoggedIn: true,
          isLoading: false,
          error: null,
        });
        
        return true;
      },
      
      logout: () => {
        set({
          currentUser: null,
          isLoggedIn: false,
          error: null,
        });
      },
      
      updateUser: (updates: Partial<User>) => {
        set(state => ({
          currentUser: state.currentUser 
            ? { ...state.currentUser, ...updates }
            : null,
        }));
      },
      
      clearError: () => {
        set({ error: null });
      },
      
      getReferralRecords: () => get().referralRecords,
      
      addReferralRecord: (record: ReferralRecord) => {
        set(state => ({
          referralRecords: [record, ...state.referralRecords],
        }));
        
        // 推荐人获得50积分
        usePointsStore.getState().earnPoints(50, `推荐好友 ${record.refereeName} 注册`);
      },
    }),
    {
      name: 'water-nezha-user',
      partialize: (state) => ({
        currentUser: state.currentUser,
        isLoggedIn: state.isLoggedIn,
        referralRecords: state.referralRecords,
      }),
    }
  )
);
