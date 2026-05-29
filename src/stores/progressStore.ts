// Progress Store - Zustand state management for progress tracking
import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export interface ProgressDataPoint {
  id: string;
  userId: string;
  date: Date;
  weight?: number;
  bodyFat?: number;
  measurements?: {
    chest?: number;
    waist?: number;
    hips?: number;
    arms?: number;
    thighs?: number;
  };
  photos?: string[];
  notes?: string;
}

export interface Projection {
  date: Date;
  metric: string;
  value: number;
  confidenceInterval: {
    lower: number;
    upper: number;
  };
}

export interface MetricSelection {
  weight: boolean;
  bodyFat: boolean;
  measurements: boolean;
}

export interface TimeRange {
  start: Date;
  end: Date;
  preset: '7d' | '30d' | '90d' | '1y' | 'all' | 'custom';
}

interface ProgressState {
  dataPoints: ProgressDataPoint[];
  projections: Projection[];
  selectedMetrics: MetricSelection;
  timeRange: TimeRange;
  isLoading: boolean;
  isSyncing: boolean;
  lastSyncedAt?: Date;
  
  // Actions
  addDataPoint: (dataPoint: Omit<ProgressDataPoint, 'id' | 'userId'>) => void;
  updateDataPoint: (id: string, updates: Partial<ProgressDataPoint>) => void;
  deleteDataPoint: (id: string) => void;
  
  // Projections
  setProjections: (projections: Projection[]) => void;
  clearProjections: () => void;
  
  // Filters
  setSelectedMetrics: (metrics: Partial<MetricSelection>) => void;
  setTimeRange: (range: TimeRange) => void;
  
  // Queries
  getFilteredData: () => ProgressDataPoint[];
  getLatestDataPoint: () => ProgressDataPoint | null;
  
  // Sync actions
  syncToSupabase: () => Promise<void>;
  syncFromSupabase: () => Promise<void>;
  setLoading: (loading: boolean) => void;
}

export const useProgressStore = create<ProgressState>()(
  subscribeWithSelector((set, get) => ({
    dataPoints: [],
    projections: [],
    selectedMetrics: {
      weight: true,
      bodyFat: true,
      measurements: false
    },
    timeRange: {
      start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      end: new Date(),
      preset: '30d'
    },
    isLoading: false,
    isSyncing: false,

    addDataPoint: (dataPoint) => {
      const newDataPoint: ProgressDataPoint = {
        ...dataPoint,
        id: `progress-${Date.now()}`,
        userId: 'current-user' // TODO: Get from auth
      };

      set((state) => ({
        dataPoints: [...state.dataPoints, newDataPoint].sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        )
      }));

      // Trigger sync
      get().syncToSupabase();
    },

    updateDataPoint: (id, updates) =>
      set((state) => ({
        dataPoints: state.dataPoints.map((dp) =>
          dp.id === id ? { ...dp, ...updates } : dp
        )
      })),

    deleteDataPoint: (id) =>
      set((state) => ({
        dataPoints: state.dataPoints.filter((dp) => dp.id !== id)
      })),

    setProjections: (projections) => set({ projections }),

    clearProjections: () => set({ projections: [] }),

    setSelectedMetrics: (metrics) =>
      set((state) => ({
        selectedMetrics: { ...state.selectedMetrics, ...metrics }
      })),

    setTimeRange: (range) => set({ timeRange: range }),

    getFilteredData: () => {
      const state = get();
      return state.dataPoints.filter((dp) => {
        const date = new Date(dp.date);
        return date >= state.timeRange.start && date <= state.timeRange.end;
      });
    },

    getLatestDataPoint: () => {
      const state = get();
      if (state.dataPoints.length === 0) return null;
      return state.dataPoints[state.dataPoints.length - 1];
    },

    syncToSupabase: async () => {
      set({ isSyncing: true });
      try {
        // TODO: Implement Supabase sync
        console.log('Syncing progress to Supabase...');
        set({ lastSyncedAt: new Date() });
      } catch (error) {
        console.error('Sync error:', error);
      } finally {
        set({ isSyncing: false });
      }
    },

    syncFromSupabase: async () => {
      set({ isLoading: true });
      try {
        // TODO: Implement Supabase sync
        console.log('Loading progress from Supabase...');
      } catch (error) {
        console.error('Load error:', error);
      } finally {
        set({ isLoading: false });
      }
    },

    setLoading: (loading) => set({ isLoading: loading })
  }))
);
