'use client';

import { create } from 'zustand';
import type { User, AppView, Resource, StudyGroup, Notification } from '@/types';
import { api } from '@/lib/api';

interface AppState {
  // Auth
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Navigation
  currentView: AppView;
  selectedResourceId: number | null;
  selectedGroupId: number | null;

  // Data cache
  notifications: Notification[];
  unreadCount: number;

  // Actions
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
  setView: (view: AppView, id?: number) => void;
  setUser: (user: User | null) => void;
  refreshNotifications: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  currentView: 'landing',
  selectedResourceId: null,
  selectedGroupId: null,
  notifications: [],
  unreadCount: 0,

  initialize: async () => {
    const token = api.getToken();
    if (!token) {
      set({ isLoading: false, currentView: 'landing' });
      return;
    }
    try {
      const data = await api.getMe();
      set({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
        currentView: 'dashboard',
      });
      // Load notifications
      get().refreshNotifications();
    } catch {
      api.setToken(null);
      set({ isLoading: false, currentView: 'landing' });
    }
  },

  login: async (email, password) => {
    const data = await api.login(email, password);
    set({
      user: data.user,
      isAuthenticated: true,
      currentView: 'dashboard',
    });
    get().refreshNotifications();
  },

  register: async (username, email, password, fullName) => {
    const data = await api.register(username, email, password, fullName);
    set({
      user: data.user,
      isAuthenticated: true,
      currentView: 'dashboard',
    });
  },

  logout: () => {
    api.setToken(null);
    set({
      user: null,
      isAuthenticated: false,
      currentView: 'landing',
      selectedResourceId: null,
      selectedGroupId: null,
      notifications: [],
      unreadCount: 0,
    });
  },

  setView: (view, id) => {
    const updates: Partial<AppState> = { currentView: view };
    if (view === 'resource-detail' && id !== undefined) {
      updates.selectedResourceId = id;
    }
    if (view === 'group-detail' && id !== undefined) {
      updates.selectedGroupId = id;
    }
    set(updates);
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  },

  setUser: (user) => set({ user }),

  refreshNotifications: async () => {
    try {
      const data = await api.getNotifications();
      set({ notifications: data.notifications, unreadCount: data.unreadCount });
    } catch {
      // Silently fail
    }
  },
}));
