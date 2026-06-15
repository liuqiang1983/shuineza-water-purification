import { create } from 'zustand';
import type { ServiceBooking, UserDevice, FilterSubscription } from '../types';
import { userDevices as initialDevices, filterSubscriptions as initialSubscriptions, serviceBookings as initialBookings } from '../data/mockData';

interface UserServiceState {
  devices: UserDevice[];
  subscriptions: FilterSubscription[];
  bookings: ServiceBooking[];
  
  // Actions
  addBooking: (booking: ServiceBooking) => void;
  cancelBooking: (bookingId: string) => void;
  updateSubscriptionStatus: (id: string, status: FilterSubscription['status']) => void;
  addDevice: (device: UserDevice) => void;
  removeDevice: (deviceId: string) => void;
  getUpcomingBookings: () => ServiceBooking[];
  getExpiringFilters: () => UserDevice[];
}

export const useUserServiceStore = create<UserServiceState>((set, get) => ({
  devices: initialDevices,
  subscriptions: initialSubscriptions,
  bookings: initialBookings,

  addBooking: (booking) => {
    set((state) => ({
      bookings: [...state.bookings, booking]
    }));
  },

  cancelBooking: (bookingId) => {
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === bookingId ? { ...b, status: 'cancelled' as const } : b
      )
    }));
  },

  updateSubscriptionStatus: (id, status) => {
    set((state) => ({
      subscriptions: state.subscriptions.map((s) =>
        s.id === id ? { ...s, status } : s
      )
    }));
  },

  addDevice: (device) => {
    set((state) => ({
      devices: [...state.devices, device]
    }));
  },

  removeDevice: (deviceId) => {
    set((state) => ({
      devices: state.devices.filter((d) => d.id !== deviceId)
    }));
  },

  getUpcomingBookings: () => {
    return get().bookings.filter(
      (b) => b.status === 'pending' || b.status === 'confirmed'
    );
  },

  getExpiringFilters: () => {
    return get().devices.filter((d) => d.filterRemindDays <= 30);
  }
}));
