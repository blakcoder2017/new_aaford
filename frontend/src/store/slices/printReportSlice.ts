
import { createSlice, createAsyncThunk, PayloadAction, isRejectedWithValue } from "@reduxjs/toolkit";
import { api } from "@/services/api";
import { RootState } from "../store";

interface TrainingDetails {
    // Define the structure based on your API response
    // Example fields:
    id: string;
    name: string;
    participants: number;
    // Add other fields as needed
}

interface ReportState {
    results: Record<string, unknown> | null;
    total: number | null;
    totalParticipantsInFilteredSet: number | null;
    trainings: TrainingDetails[];
    trainingDetails: TrainingDetails | null;
    loading: boolean;
    error: string | null;
}

const initialState: ReportState = {
    results: null,
    total: null,
    totalParticipantsInFilteredSet: null,
    trainings: [],
    trainingDetails: null,
    loading: false,
    error: null
};

export const fetchTrainingSessions = createAsyncThunk(
 'trainingDashboard/fetchTrainingSessions',
  async (filters: Record<string, string | number | boolean>, { rejectWithValue }) => {
    try {
        const stringFilters: Record<string, string> = {};
        Object.entries(filters).forEach(([key, value]) => {
            stringFilters[key] = String(value);
        });
        const params = new URLSearchParams(stringFilters).toString()
        const response = await api.get(`/training-insights/get-all-training?${params}`);
        console.log(response)
        return response.data.data // Assuming the API returns { total_beneficiaries: number }
    } catch (error: unknown) {
        console.error("Error in fetchTrainingSessions", error);
        if (error && typeof error === "object" && "response" in error && error.response && typeof error.response === "object" && "data" in error.response && error.response.data && typeof error.response.data === "object" && "message" in error.response.data) {
         
            return rejectWithValue(error.response.data.message || 'Failed to fetch total training');
        }
        return rejectWithValue('Failed to fetch total training');
    }
  }
);

export const fetchTrainingDetails = createAsyncThunk(
  'trainingDashboard/fetchTrainingDetails',
  async (trainingSessionId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/training-insights/${trainingSessionId}/participants`);
      return response.data.data.trainingSession;
    } catch (error) {
      console.error("Error in fetchTrainingDetails thunk:", error);
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch total training');
    }
  }

);

const reportSlice = createSlice({
    name: 'reports',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
        .addCase(fetchTrainingSessions.pending, (state) => {state.loading = true; state.error = null})
        .addCase(fetchTrainingSessions.fulfilled, (state, action) => { state.loading = false; state.total = action.payload; })
        .addCase(fetchTrainingSessions.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

           // Training Details (Specific addCase handlers for pending/fulfilled/rejected for finer control)
              .addCase(fetchTrainingDetails.pending, (state) => {
                state.loading = true; // Specific pending for details page
                state.error = null;
                state.trainingDetails = null; // Clear previous details
              })
              .addCase(fetchTrainingDetails.fulfilled, (state, action: PayloadAction<TrainingDetails>) => {
                state.loading = false;
                state.trainingDetails = action.payload;
              })
              .addCase(fetchTrainingDetails.rejected, (state, action: PayloadAction<unknown>) => {
                state.loading = false;
                state.error = (action.payload as string) || 'Failed to fetch training details';
                state.trainingDetails = null;
              })
        
    }
})

export default reportSlice.reducer