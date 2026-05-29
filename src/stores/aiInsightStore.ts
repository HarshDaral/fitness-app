// AI Insight Store - Zustand state management for AI-generated insights
import { create } from 'zustand';

export interface AIInsight {
  id: string;
  userId: string;
  type: 'critical' | 'improvement' | 'motivation' | 'upgrade';
  priority: number; // 0-100
  title: string;
  description: string;
  actionable: boolean;
  actions?: string[];
  timestamp: Date;
  dismissed: boolean;
  category: 'nutrition' | 'workout' | 'recovery' | 'progress' | 'general';
}

interface AIInsightState {
  insights: AIInsight[];
  dailyInsightCount: number;
  lastAnalysisAt?: Date;
  isAnalyzing: boolean;
  
  // Actions
  addInsight: (insight: Omit<AIInsight, 'id' | 'userId' | 'dismissed'>) => void;
  dismissInsight: (id: string) => void;
  clearInsights: () => void;
  
  // Analysis
  triggerAnalysis: () => Promise<void>;
  setAnalyzing: (analyzing: boolean) => void;
  
  // Queries
  getActiveInsights: () => AIInsight[];
  getInsightsByType: (type: AIInsight['type']) => AIInsight[];
  getInsightsByCategory: (category: AIInsight['category']) => AIInsight[];
}

export const useAIInsightStore = create<AIInsightState>((set, get) => ({
  insights: [],
  dailyInsightCount: 0,
  isAnalyzing: false,

  addInsight: (insight) => {
    const newInsight: AIInsight = {
      ...insight,
      id: `insight-${Date.now()}`,
      userId: 'current-user', // TODO: Get from auth
      dismissed: false
    };

    set((state) => ({
      insights: [...state.insights, newInsight],
      dailyInsightCount: state.dailyInsightCount + 1
    }));
  },

  dismissInsight: (id) =>
    set((state) => ({
      insights: state.insights.map((insight) =>
        insight.id === id ? { ...insight, dismissed: true } : insight
      )
    })),

  clearInsights: () => set({ insights: [], dailyInsightCount: 0 }),

  triggerAnalysis: async () => {
    set({ isAnalyzing: true });
    try {
      // TODO: Implement AI analysis
      console.log('Running AI analysis...');
      set({ lastAnalysisAt: new Date() });
    } catch (error) {
      console.error('Analysis error:', error);
    } finally {
      set({ isAnalyzing: false });
    }
  },

  setAnalyzing: (analyzing) => set({ isAnalyzing: analyzing }),

  getActiveInsights: () => {
    const state = get();
    return state.insights
      .filter((insight) => !insight.dismissed)
      .sort((a, b) => b.priority - a.priority);
  },

  getInsightsByType: (type) => {
    const state = get();
    return state.insights.filter(
      (insight) => insight.type === type && !insight.dismissed
    );
  },

  getInsightsByCategory: (category) => {
    const state = get();
    return state.insights.filter(
      (insight) => insight.category === category && !insight.dismissed
    );
  }
}));
