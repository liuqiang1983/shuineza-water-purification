import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type TicketType = '售后' | '物流' | '技术' | '投诉' | '其他';
export type TicketStatus = 'pending' | 'processing' | 'resolved' | 'closed';

export interface TicketMessage {
  id: string;
  content: string;
  sender: 'user' | 'admin';
  senderName: string;
  createdAt: Date;
}

export interface Ticket {
  id: string;
  userId: string;
  userName: string;
  orderId?: string;
  orderNo?: string;
  type: TicketType;
  status: TicketStatus;
  title: string;
  content: string;
  messages: TicketMessage[];
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
  isUrgent: boolean; // pending超24h标记
}

interface TicketState {
  tickets: Ticket[];
  createTicket: (userId: string, userName: string, type: TicketType, title: string, content: string, orderId?: string, orderNo?: string) => Ticket;
  getTicketById: (id: string) => Ticket | undefined;
  getTicketsByUser: (userId: string) => Ticket[];
  updateTicketStatus: (id: string, status: TicketStatus) => boolean;
  addReply: (ticketId: string, content: string, isAdmin: boolean, senderName: string) => boolean;
  checkUrgentTickets: () => void;
}

export const useTicketStore = create<TicketState>()(
  persist(
    (set, get) => ({
      tickets: [],

      createTicket: (userId, userName, type, title, content, orderId, orderNo) => {
        const newTicket: Ticket = {
          id: `TKT${Date.now()}`,
          userId,
          userName,
          orderId,
          orderNo,
          type,
          status: 'pending',
          title,
          content,
          messages: [
            {
              id: `MSG${Date.now()}`,
              content,
              sender: 'user',
              senderName: userName,
              createdAt: new Date(),
            },
          ],
          createdAt: new Date(),
          updatedAt: new Date(),
          isUrgent: false,
        };

        set((state) => ({
          tickets: [newTicket, ...state.tickets],
        }));

        return newTicket;
      },

      getTicketById: (id) => {
        return get().tickets.find((t) => t.id === id);
      },

      getTicketsByUser: (userId) => {
        return get().tickets.filter((t) => t.userId === userId);
      },

      updateTicketStatus: (id, status) => {
        const ticket = get().tickets.find((t) => t.id === id);
        if (!ticket) return false;

        set((state) => ({
          tickets: state.tickets.map((t) =>
            t.id === id
              ? {
                  ...t,
                  status,
                  updatedAt: new Date(),
                  resolvedAt: status === 'resolved' ? new Date() : t.resolvedAt,
                }
              : t
          ),
        }));

        return true;
      },

      addReply: (ticketId, content, isAdmin, senderName) => {
        const ticket = get().tickets.find((t) => t.id === ticketId);
        if (!ticket) return false;

        const newMessage: TicketMessage = {
          id: `MSG${Date.now()}`,
          content,
          sender: isAdmin ? 'admin' : 'user',
          senderName,
          createdAt: new Date(),
        };

        set((state) => ({
          tickets: state.tickets.map((t) =>
            t.id === ticketId
              ? {
                  ...t,
                  messages: [...t.messages, newMessage],
                  updatedAt: new Date(),
                  status: t.status === 'pending' && isAdmin ? 'processing' : t.status,
                }
              : t
          ),
        }));

        return true;
      },

      checkUrgentTickets: () => {
        const now = Date.now();
        const urgentThreshold = 24 * 60 * 60 * 1000; // 24小时

        set((state) => ({
          tickets: state.tickets.map((t) => {
            if (t.status === 'pending') {
              const createdTime = new Date(t.createdAt).getTime();
              const isUrgent = now - createdTime > urgentThreshold;
              return { ...t, isUrgent };
            }
            return t;
          }),
        }));
      },
    }),
    {
      name: 'ticket-storage',
    }
  )
);
