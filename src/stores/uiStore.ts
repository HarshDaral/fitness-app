// UI Store - Zustand state management for UI state (modals, toasts, sync status)
import { create } from 'zustand';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}

export interface Modal {
  id: string;
  type: 'onboarding' | 'levelUp' | 'achievement' | 'upgrade' | 'settings' | 'custom';
  props?: any;
}

export interface SyncStatus {
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncedAt?: Date;
  pendingChanges: number;
}

interface UIState {
  toasts: Toast[];
  modals: Modal[];
  syncStatus: SyncStatus;
  sidebarCollapsed: boolean;
  
  // Toast actions
  showToast: (toast: Omit<Toast, 'id'>) => void;
  dismissToast: (id: string) => void;
  clearToasts: () => void;
  
  // Modal actions
  openModal: (modal: Omit<Modal, 'id'>) => void;
  closeModal: (id: string) => void;
  closeAllModals: () => void;
  
  // Sync status
  setSyncStatus: (status: Partial<SyncStatus>) => void;
  
  // Sidebar
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  toasts: [],
  modals: [],
  syncStatus: {
    isOnline: true,
    isSyncing: false,
    pendingChanges: 0
  },
  sidebarCollapsed: false,

  showToast: (toast) => {
    const newToast: Toast = {
      ...toast,
      id: `toast-${Date.now()}`,
      duration: toast.duration || 5000
    };

    set((state) => ({
      toasts: [...state.toasts, newToast].slice(-3) // Max 3 toasts
    }));

    // Auto-dismiss
    if (newToast.duration) {
      setTimeout(() => {
        get().dismissToast(newToast.id);
      }, newToast.duration);
    }
  },

  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id)
    })),

  clearToasts: () => set({ toasts: [] }),

  openModal: (modal) => {
    const newModal: Modal = {
      ...modal,
      id: `modal-${Date.now()}`
    };

    set((state) => ({
      modals: [...state.modals, newModal]
    }));
  },

  closeModal: (id) =>
    set((state) => ({
      modals: state.modals.filter((m) => m.id !== id)
    })),

  closeAllModals: () => set({ modals: [] }),

  setSyncStatus: (status) =>
    set((state) => ({
      syncStatus: { ...state.syncStatus, ...status }
    })),

  toggleSidebar: () =>
    set((state) => ({
      sidebarCollapsed: !state.sidebarCollapsed
    })),

  setSidebarCollapsed: (collapsed) =>
    set({ sidebarCollapsed: collapsed })
}));
