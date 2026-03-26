import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../services/api';

interface ProgramBreakdown {
  total_beneficiaries: number;
  agric_only: number;
  nutrition_only: number;
  both_agric_and_nutrition: number;
}

interface DashboardStats {
  totalBeneficiaries: number;
  totalHouseholds: number;
  totalCommunityInstitutions: number;
  totalTrainings: number;
  geographicalCoverage: {
    districts: number;
    communities: number;
  };
}


interface DashboardState {
  totalBeneficiaries: number | null;
  totalHouseholds: number | null;
  totalCommunityInstitutions: number | null;
  totalUniqueBeneficiariesTrained: number | null;
  participationBySex: { sex: string; total_participants: number }[];
  participationByAgeGroup: { age_group: string; total_participants: number }[];
  programBreakdown: ProgramBreakdown | null;
  stats: DashboardStats | null; 
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  totalBeneficiaries: null,
  totalHouseholds: null,
  totalCommunityInstitutions: null,
  totalUniqueBeneficiariesTrained: null,
  participationBySex: [],
  participationByAgeGroup: [],
  programBreakdown: null,
  stats: null,
  loading: false,
  error: null,
};

export const fetchTotalBeneficiaries = createAsyncThunk(
  'dashboard/fetchTotalBeneficiaries',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/beneficiaries/total-beneficiaries');
      return response.data.data.totalBeneficiaries; // Assuming the API returns { total_beneficiaries: number }
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
       
        const err = error as { response?: { data?: { message?: string } } };
        return rejectWithValue(err.response?.data?.message || 'Failed to fetch total beneficiaries');
      }
      return rejectWithValue('Failed to fetch total beneficiaries');
    }
  }
);

export const fetchTotalHouseholds = createAsyncThunk(
  'dashboard/fetchTotalHouseholds',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/households');
      // Assuming /households returns an object with a 'results' key containing an array
      // We will count the length of the results array for the total number of households
     // console.log(response.data.results);
      return response.data.total;
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const err = error as { response?: { data?: { message?: string } } };
        return rejectWithValue(err.response?.data?.message || 'Failed to fetch total households');
      }
      return rejectWithValue('Failed to fetch total households');
    }
  }
);

export const fetchTotalCommunityInstitutions = createAsyncThunk(
  'dashboard/fetchTotalCommunityInstitutions',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/community-institutions');
      // Assuming /community-institutions returns an object with a 'results' key containing an array
      // We will count the length of the results array for the total number of institutions
      return response.data.total;
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const err = error as { response?: { data?: { message?: string } } };
        return rejectWithValue(err.response?.data?.message || 'Failed to fetch total community institutions');
      }
      return rejectWithValue('Failed to fetch total community institutions');
    }
  }
);

export const fetchTotalUniqueBeneficiariesTrained = createAsyncThunk(
  'dashboard/fetchTotalUniqueBeneficiariesTrained',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/training-insights/total-unique-beneficiaries-trained');
      // Assuming the API returns { total_unique_beneficiaries_trained: number }
     // console.log(response.data.data.totalUniqueBeneficiariesTrained);
      return response.data.data.totalUniqueBeneficiariesTrained;
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const err = error as { response?: { data?: { message?: string } } };
        return rejectWithValue(err.response?.data?.message || 'Failed to fetch total unique beneficiaries trained');
      }
      return rejectWithValue('Failed to fetch total unique beneficiaries trained');
    }
  }
);

export const fetchParticipationBySex = createAsyncThunk(
  'dashboard/fetchParticipationBySex',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/training-insights/by-sex');
      // Assuming the API returns { data: { participation: [...] }}
      //console.log(response.data.data.participation)
      return response.data.data.participation;
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const err = error as { response?: { data?: { message?: string } } };
        return rejectWithValue(err.response?.data?.message || 'Failed to fetch participation by sex');
      }
      return rejectWithValue('Failed to fetch participation by sex');
    }
  }
);

export const fetchParticipationByAgeGroup = createAsyncThunk(
  'dashboard/fetchParticipationByAgeGroup',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/training-insights/by-age-group');
      // Assuming the API returns { data: { participation: [...] }}
      return response.data.data.participation;
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        // Type assertion to access response property
        const err = error as { response?: { data?: { message?: string } } };
        return rejectWithValue(err.response?.data?.message || 'Failed to fetch participation by age group');
      }
      return rejectWithValue('Failed to fetch participation by age group');
    }
  }
);

export const fetchProgramBreakdown = createAsyncThunk(
  'dashboard/fetchProgramBreakdown',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/training-insights/breakdown');
      // The payload is the 'breakdown' object from the API response
      return response.data.data.breakdown;
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const err = error as { response?: { data?: { message?: string } } };
        return rejectWithValue(err.response?.data?.message || 'Failed to fetch program breakdown');
      }
      return rejectWithValue('Failed to fetch program breakdown');
    }
  }
);


const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
    reducers: {
    // This action will be used to update the stats from the Dashboard component
    setDashboardStats: (state, action: PayloadAction<DashboardStats>) => {
      state.stats = action.payload;
      state.loading = false;
    },
    // Action to indicate that the data is being compiled
    setDashboardLoading: (state) => {
        state.loading = true;
    }
  },
  extraReducers: (builder) => {
    builder
      // Handle Total Beneficiaries
      .addCase(fetchTotalBeneficiaries.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchTotalBeneficiaries.fulfilled, (state, action) => { state.loading = false; state.totalBeneficiaries = action.payload; })
      .addCase(fetchTotalBeneficiaries.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      // Handle Total Households
      .addCase(fetchTotalHouseholds.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchTotalHouseholds.fulfilled, (state, action) => { state.loading = false; state.totalHouseholds = action.payload; })
      .addCase(fetchTotalHouseholds.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      // Handle Total Community Institutions
      .addCase(fetchTotalCommunityInstitutions.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchTotalCommunityInstitutions.fulfilled, (state, action) => { state.loading = false; state.totalCommunityInstitutions = action.payload; })
      .addCase(fetchTotalCommunityInstitutions.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      // Handle Total Unique Beneficiaries Trained
      .addCase(fetchTotalUniqueBeneficiariesTrained.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchTotalUniqueBeneficiariesTrained.fulfilled, (state, action) => { state.loading = false; state.totalUniqueBeneficiariesTrained = action.payload; })
      .addCase(fetchTotalUniqueBeneficiariesTrained.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      // Handle Participation By Sex
      .addCase(fetchParticipationBySex.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchParticipationBySex.fulfilled, (state, action) => { state.loading = false; state.participationBySex = action.payload; })
      .addCase(fetchParticipationBySex.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      // Handle Participation By Age Group
      .addCase(fetchParticipationByAgeGroup.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchParticipationByAgeGroup.fulfilled, (state, action) => { state.loading = false; state.participationByAgeGroup = action.payload; })
      .addCase(fetchParticipationByAgeGroup.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
 
      .addCase(fetchProgramBreakdown.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProgramBreakdown.fulfilled, (state, action) => { state.loading = false; state.programBreakdown = action.payload; })
      .addCase(fetchProgramBreakdown.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
    },
});

export default dashboardSlice.reducer;