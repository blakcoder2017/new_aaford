import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { geminiAI, AIInsight, DashboardData } from '../../services/geminiAI';

interface AIInsightsState {
  insights: AIInsight | null;
  loading: boolean;
  error: string | null;
  lastUpdated: string | null;
}

const initialState: AIInsightsState = {
  insights: null,
  loading: false,
  error: null,
  lastUpdated: null,
};

// Async thunk to generate AI insights
export const generateAIInsights = createAsyncThunk(
  'aiInsights/generateInsights',
  async (dashboardData: DashboardData, { rejectWithValue }) => {
    try {
      const insights = await geminiAI.generateDashboardInsights(dashboardData);
      return insights;
    } catch (error: unknown) {
      const errorMessage = (error as Error).message || 'Failed to generate AI insights';
      return rejectWithValue(errorMessage);
    }
  }
);

const aiInsightsSlice = createSlice({
  name: 'aiInsights',
  initialState,
  reducers: {
    clearInsights: (state) => {
      state.insights = null;
      state.error = null;
      state.lastUpdated = null;
    },
    resetError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(generateAIInsights.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(generateAIInsights.fulfilled, (state, action) => {
        state.loading = false;
        state.insights = action.payload;
        state.lastUpdated = new Date().toISOString();
        state.error = null;
      })
      .addCase(generateAIInsights.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearInsights, resetError } = aiInsightsSlice.actions;
export default aiInsightsSlice.reducer; 