
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../services/api'; // Adjust this path correctly relative to THIS file
// You typically import RootState/AppDispatch from your store/index.ts, not here.
// import { RootState } from '../store'; // Remove this line if not used directly within the slice itself for state access/typing

// --- 1. Define Types/Interfaces ---

// Type for a single training session object (based on your backend's TrainingSession model)
interface TrainingSession {
  training_session_id: string;
  training_date: string; // Stored as VARCHAR, but represents a date
  module_name: string;
  training_topic: string;
  trainer_name: string;
  trainer_contact: string;
  Region: string;
  District: string;
  Operational_area?: string; // Optional field
  Community: string;
  created_at: string; // ISO date string
  updated_at: string; // ISO date string
  // Add any other properties your TrainingSession might have
}

// Type for a single quarterly insight entry
export interface QuarterlyTrainingInsight {
  quarter: string;
  total_sessions: number;
  total_participants: number;
}

// Type for a single training by region entry
interface TrainingByRegion {
    region_name: string;
    total_sessions: number;
    total_participants: number;
}

// Type for a single participants per session entry
interface ParticipantsPerSession {
    total_participants: number;
    training_session_id: string;
    training_date: string;
    module_name: string;
    training_topic: string;
}

// Type for a single attendance record (define fields as per your backend's Attendance model)
interface Attendance {
    attendance_id: string;
    participant_id: string;
    participant_name: string;
    participant_age: number;
    participant_gender: string;
    attended: boolean;
    // Add any other relevant fields from your backend's Attendance model
}

// Type for detailed training session (for /:id/participants endpoint)
interface TrainingDetails {
    training_session_id: string;
    training_date: string;
    module_name: string;
    training_topic: string;
    trainer_name: string;
    trainer_contact: string;
    Region: string;
    District: string;
    Operational_area?: string;
    Community: string;
    created_at: string;
    updated_at: string;
    Attendances: Attendance[];
}

interface TrainingFilters {
  searchTerm: string;
  region: string;
  district: string;
  community: string;
  module: string;
  page: number;
  dateFrom: string;
  dateTo: string;
  limit: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  gender: string;
  ageRange: number[];
}


// Type for the full backend response for filtered trainings (matching Postman output)
interface BackendFilteredTrainingsResponse {
    status: string;
    results: number; 
    page: number;// Number of items on current page
    total: number; // Total items matching filters (across all pages)
    totalParticipantsInFilteredSet: number; // Total unique participants in the filtered set
    totalPages: number;
    limit: number;
    data: { // This 'data' object contains the 'trainings' array
        trainings: TrainingSession[]; // Array of TrainingSession objects
    };
}

// Main Redux state interface for the slice
interface TrainingReportDashboardState {
  totalUniqueTrainings: number | null;
  totalUniqueParticipants: number | null;
  averageAttendancePerSession: number | null;
  averageAgeOfParticipants: number | null;
  
  quarterlyTrainingInsights: QuarterlyTrainingInsight[];
  trainingByRegion: TrainingByRegion[];
  participantsPerSession: ParticipantsPerSession[];
  
  filteredTrainings: TrainingSession[]; // Array of TrainingSession objects
  filteredTrainingsTotalCount: number;
  totalParticipantsInFilteredSet: number;

  trainingDetails: TrainingDetails | []; // Nullable detailed training session object
  filters: TrainingFilters;
  loading: boolean;
  page: number;
  totalPages: number;
  totalCount: number;
  limit: number;
  error: string | null;
  mode: 'paginated' | 'all';
}

// --- 2. Initial State ---
const initialState: TrainingReportDashboardState = {
  totalUniqueTrainings: null,
  totalUniqueParticipants: null,
  averageAttendancePerSession: null,
  averageAgeOfParticipants: null,
  
  quarterlyTrainingInsights: [],
  trainingByRegion: [],
  participantsPerSession: [],
  
  filteredTrainings: [],
  filteredTrainingsTotalCount: 0,
  totalParticipantsInFilteredSet: 0,

  trainingDetails: [], // Initialize as null

  filters: {
    searchTerm: '',
    region: '',
    district: '',
    community: '',
    module: '',
    page: 1,
    dateFrom: '',
    dateTo: '',
    limit: 10,
    sortBy: undefined,
    sortOrder: undefined,
    gender: '',
    ageRange: [],
  },

  loading: false,
  error: null,
  mode: 'paginated',
  totalPages: 0,
  totalCount: 0,
  limit: 10,
  page: 1
};

interface TrainingArgs {
 filters: Record<string, unknown>;
  mode?: 'paginated' | 'all'; 
}

// --- 3. API Endpoints ---
const TOTAL_TRAININGS_URL = `/training-insights/total-training-sessions`;
const UNIQUE_PARTICIPANTS_URL = `/training-insights/total-unique-beneficiaries-trained`;
const AVG_ATTENDANCE_URL = `/training-insights/average-attendance-per-session`;
const AVG_AGE_URL = `/training-insights/average-age-of-participants`;
const QUARTERLY_INSIGHTS_URL = `/training-insights/quarterly-insights`;
const TRAINING_BY_REGION_URL = `/training-insights/by-region`;
const PARTICIPANTS_PER_SESSION_URL = `/training-insights/participants-per-session`;
const ALL_TRAININGS_URL = `/training-insights/get-all-trainings`; // Corrected endpoint if it was `/all-trainings` earlier
const TRAINING_DETAILS_BASE_URL = `/training-insights`;

// --- 4. Async Thunks (Data Fetching Logic) ---

// Helper for consistent error handling in thunks
const getErrorMessage = (error: unknown): string => {
  if (typeof error === "object" && error !== null && "response" in error && 
      typeof (error as { response?: { data?: { message?: string } } }).response === "object") {
    const err = error as { response?: { data?: { message?: string } } };
    return err.response?.data?.message || (error as unknown as Error).message || "An unknown network error occurred";
  }
  return error instanceof Error ? error.message : "An unknown error occurred";
};

export const fetchTotalUniqueTrainings = createAsyncThunk(
  'trainingDashboard/fetchTotalUniqueTrainings',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(TOTAL_TRAININGS_URL);
      return response.data.data.totalTrainings;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchTotalUniqueParticipants = createAsyncThunk(
  'trainingDashboard/fetchTotalUniqueParticipants',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(UNIQUE_PARTICIPANTS_URL);
      return response.data.data.totalUniqueBeneficiariesTrained;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchAverageAttendancePerSession = createAsyncThunk(
  'trainingDashboard/fetchAverageAttendancePerSession',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(AVG_ATTENDANCE_URL);
      return response.data.data.averageAttendancePerSession;
    } catch (error) {
      console.error('Error fetching average attendance:', error); // Keep specific logs for network issues
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchAverageAgeOfParticipants = createAsyncThunk(
  'trainingDashboard/fetchAverageAgeOfParticipants',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(AVG_AGE_URL);
      return response.data.data.averageAge;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchQuarterlyTrainingInsights = createAsyncThunk(
  'trainingDashboard/fetchQuarterlyTrainingInsights',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(QUARTERLY_INSIGHTS_URL);
      return response.data.data.quarterlyInsights;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchTrainingByRegion = createAsyncThunk(
  'trainingDashboard/fetchTrainingByRegion',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(TRAINING_BY_REGION_URL);
      return response.data.data.trainingByRegion;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchParticipantsPerSession = createAsyncThunk(
  'trainingDashboard/fetchParticipantsPerSession',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(PARTICIPANTS_PER_SESSION_URL);
      return response.data.data.participantsPerSession;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchFilteredTrainingSessions = createAsyncThunk(
  'trainingDashboard/fetchFilteredTrainingSessions',
  async (
     { filters, mode }: TrainingArgs,
    { rejectWithValue }
  ) => {
    try {
    const nonEmptyFilters = Object.entries(filters).reduce<Record<string, string>>((acc, [key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          acc[key] = String(value);
        }
        return acc;
      }, {});

      // 2. Create URLSearchParams only from the non-empty filters
         if (mode === 'all') {
        delete nonEmptyFilters.page;
        delete nonEmptyFilters.limit;
      }
      const params = new URLSearchParams(nonEmptyFilters).toString();

      let requestUrl = '/training-insights/get-all-training';
      if (params) {
        requestUrl = `/training-insights/get-all-training?${params}`;
      }
      
   //   console.log("Request URL for filtered trainings:", requestUrl); // Debugging: See the final URL

      const response = await api.get(requestUrl);
     // console.log("Response from fetchFilteredTrainingSessions (in thunk):", response.data);
      
      return response.data as BackendFilteredTrainingsResponse;
    } catch (error: unknown) {
      console.error("Error in fetchFilteredTrainingSessions thunk:", error);
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchTrainingDetails = createAsyncThunk(
  'trainingDashboard/fetchTrainingDetails',
  async (trainingSessionId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`${TRAINING_DETAILS_BASE_URL}/${trainingSessionId}/participants`);
      return response.data.data.trainingSession;
    } catch (error) {
      console.error("Error in fetchTrainingDetails thunk:", error);
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// --- 5. Create Slice ---
const trainingReportDashboardSlice = createSlice({
  name: 'trainingReportDashboard',
  initialState,
  reducers: {
    resetDashboardState: () => initialState,
  },
  extraReducers: (builder) => {
    // Accumulations
    builder
      .addCase(fetchTotalUniqueTrainings.fulfilled, (state, action) => {
        state.loading = false;
        state.totalUniqueTrainings = action.payload;
      })
      .addCase(fetchTotalUniqueParticipants.fulfilled, (state, action) => {
        state.loading = false;
        state.totalUniqueParticipants = action.payload;
      })
      .addCase(fetchAverageAttendancePerSession.fulfilled, (state, action) => {
        state.loading = false;
        state.averageAttendancePerSession = action.payload;
      })
      .addCase(fetchAverageAgeOfParticipants.fulfilled, (state, action) => {
        state.loading = false;
        state.averageAgeOfParticipants = action.payload;
      })

      // Charts
      .addCase(fetchQuarterlyTrainingInsights.fulfilled, (state, action) => {
        state.loading = false;
        state.quarterlyTrainingInsights = action.payload;
      })
      .addCase(fetchTrainingByRegion.fulfilled, (state, action) => {
        state.loading = false;
        state.trainingByRegion = action.payload;
      })
      .addCase(fetchParticipantsPerSession.fulfilled, (state, action) => {
        state.loading = false;
        state.participantsPerSession = action.payload;
      })

      // Filtered Training Sessions
      .addCase(fetchFilteredTrainingSessions.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.filteredTrainings = action.payload.data.trainings;
        state.filteredTrainingsTotalCount = action.payload.total;
        state.totalParticipantsInFilteredSet = action.payload.totalParticipantsInFilteredSet;
        state.totalCount = action.payload.total;
      })

      // Training Details
      .addCase(fetchTrainingDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.trainingDetails = null;
      })
      .addCase(fetchTrainingDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.trainingDetails = action.payload;
      })

      // General loading and error matchers
      .addMatcher(
        (action) => action.type.endsWith('/pending'),
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith('/rejected'),
        (state, action) => {
          state.loading = false;
          // Safely check if action has a payload property
          state.error =
            typeof (action as { payload?: unknown }).payload === 'string'
              ? (action as { payload?: string }).payload
              : 'Failed to fetch data';
        }
      );
  },
});

export const { resetDashboardState } = trainingReportDashboardSlice.actions;
export default trainingReportDashboardSlice.reducer;