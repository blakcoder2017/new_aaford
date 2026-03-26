// newui/src/store/slices/customReportSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../services/api';

// Defines the request body structure
export interface ReportRequestPayload {
  reportType: 'beneficiary' | 'training' | '';
  fields: string[];
  filters?: Record<string, any>;
  sort?: { field: string; direction: 'ASC' | 'DESC' };
  pagination?: { page: number; limit: number };
  includeAttendees?: boolean;
  attendeeFields?: string[];
  attendeeFilters?: Record<string, any>;
}

// Defines the structure of the API response envelope
interface ReportApiResponse {
    status: string;
    reportType: 'beneficiary' | 'training';
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    results: number;
    data: {
      report: any[]; // The actual array of report data
    };
}

// Defines the state for this slice
interface CustomReportState {
  reportData: any[]; // Stores the items from data.report
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: CustomReportState = {
  reportData: [],
  pagination: null,
  loading: false,
  error: null,
};

export const fetchCustomReport = createAsyncThunk(
  'customReport/fetchCustomReport',
  async (payload: ReportRequestPayload, { rejectWithValue }) => {
    try {
      const response = await api.post('/reports', payload);
      return response.data as ReportApiResponse; 
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch custom report');
    }
  }
);

const customReportSlice = createSlice({
  name: 'customReport',
  initialState,
  reducers: {
    clearReportData: (state) => {
      state.reportData = [];
      state.pagination = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomReport.fulfilled, (state, action: PayloadAction<ReportApiResponse>) => {
        state.loading = false;
        // Correctly extract the nested report data and the pagination info
        state.reportData = action.payload.data.report;
        state.pagination = {
          total: action.payload.total,
          page: action.payload.page,
          limit: action.payload.limit,
          totalPages: action.payload.totalPages,
        };
      })
      .addCase(fetchCustomReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearReportData } = customReportSlice.actions;
export default customReportSlice.reducer;