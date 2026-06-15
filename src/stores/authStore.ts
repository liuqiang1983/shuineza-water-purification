import { create } from 'zustand';
interface AuthState {
  isAuthenticated: boolean;
  user: { name: string; role: string } | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}
export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  user: null,
  login: async (username: string) => { set({ isAuthenticated: true, user: { name: username, role: 'admin' } }); return true; },
  logout: () => set({ isAuthenticated: false, user: null }),
}));
