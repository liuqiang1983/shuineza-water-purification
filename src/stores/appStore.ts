import { create } from 'zustand';
import type { TabType } from '../types';

interface AppState {
  currentTab: TabType;
  setCurrentTab: (tab: TabType) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentTab: 'home',
  setCurrentTab: (tab) => set({ currentTab: tab })
}));
