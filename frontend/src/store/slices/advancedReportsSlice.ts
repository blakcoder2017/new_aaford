import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../services/api';

// Types
export interface Member {
  beneficiary_id: string;
  name: string;
  sex: string;
  Age: string;
  Region: string;
  District: string;
  community: string;
  phone_number?: string;
  agric?: string;
  nutrition?: string;
  Household?: {
    household_id: string;
    Name_of_Household_head: string;
    vc?: string;
  };
  CommunityInstitution?: {
    ci_id: string;
    Name: string;
    Type_of_CI: string;
  };
  source?: string;
  vc_fields?: {
    agric?: string;
    nutrition?: string;
    household_vc?: string;
  };
}

export interface CIInfo {
  ci_id: string;
  Name: string;
  Type_of_CI: string;
  Community: string;
  Region: string;
  District: string;
}

export interface HouseholdInfo {
  household_id: string;
  Name_of_Household_head: string;
  Sex: string;
  Household_size: number;
  vc?: string;
}

export interface GeographicStat {
  location: string;
  total_beneficiaries: number;
  male_count: number;
  female_count: number;
  avg_age: number;
  agric_participants: number;
  nutrition_participants: number;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface FilterOptions {
  community_institutions: CIInfo[];
  households: { household_id: string; Name_of_Household_head: string; vc?: string; }[];
  value_chains: string[];
  geographic_options: {
    regions: string[];
    districts: string[];
    communities: string[];
  };
}

interface AdvancedReportsState {
  // CI Members
  ciMembers: Member[];
  ciInfo: CIInfo | null;
  ciMembersLoading: boolean;
  ciMembersError: string | null;
  ciMembersPagination: Pagination | null;

  // Household Members
  householdMembers: Member[];
  householdInfo: HouseholdInfo | null;
  householdMembersLoading: boolean;
  householdMembersError: string | null;
  householdMembersPagination: Pagination | null;

  // VC Members
  vcMembers: Member[];
  vcMembersLoading: boolean;
  vcMembersError: string | null;
  vcMembersPagination: Pagination | null;
  selectedVC: string;

  // Geographic Statistics
  geographicStats: GeographicStat[];
  statsLoading: boolean;
  statsError: string | null;
  selectedGroupBy: 'region' | 'district' | 'community';

  // Filter Options
  filterOptions: FilterOptions | null;
  filterOptionsLoading: boolean;
  filterOptionsError: string | null;
}

const initialState: AdvancedReportsState = {
  // CI Members
  ciMembers: [],
  ciInfo: null,
  ciMembersLoading: false,
  ciMembersError: null,
  ciMembersPagination: null,

  // Household Members
  householdMembers: [],
  householdInfo: null,
  householdMembersLoading: false,
  householdMembersError: null,
  householdMembersPagination: null,

  // VC Members
  vcMembers: [],
  vcMembersLoading: false,
  vcMembersError: null,
  vcMembersPagination: null,
  selectedVC: '',

  // Geographic Statistics
  geographicStats: [],
  statsLoading: false,
  statsError: null,
  selectedGroupBy: 'region',

  // Filter Options
  filterOptions: null,
  filterOptionsLoading: false,
  filterOptionsError: null,
};

// Async thunks
export const fetchFilterOptions = createAsyncThunk(
  'advancedReports/fetchFilterOptions',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/advanced-reports/filter-options');
      return response.data.data;
    } catch (error: unknown) {
      const errorMessage = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to fetch filter options';
      return rejectWithValue(errorMessage);
    }
  }
);

export const fetchCIMembers = createAsyncThunk(
  'advancedReports/fetchCIMembers',
  async ({ ci_id, page = 1, limit = 50, searchTerm = '' }: { 
    ci_id: string; 
    page?: number; 
    limit?: number; 
    searchTerm?: string; 
  }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/advanced-reports/ci/${ci_id}/members`, {
        params: { page, limit, searchTerm }
      });
      return response.data;
    } catch (error: unknown) {
      const errorMessage = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to fetch CI members';
      return rejectWithValue(errorMessage);
    }
  }
);

export const fetchHouseholdMembers = createAsyncThunk(
  'advancedReports/fetchHouseholdMembers',
  async ({ household_id, page = 1, limit = 50, searchTerm = '' }: { 
    household_id: string; 
    page?: number; 
    limit?: number; 
    searchTerm?: string; 
  }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/advanced-reports/household/${household_id}/members`, {
        params: { page, limit, searchTerm }
      });
      return response.data;
    } catch (error: unknown) {
      const errorMessage = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to fetch household members';
      return rejectWithValue(errorMessage);
    }
  }
);

export const fetchVCMembers = createAsyncThunk(
  'advancedReports/fetchVCMembers',
  async ({ vc, page = 1, limit = 50, searchTerm = '', source = 'both' }: { 
    vc: string; 
    page?: number; 
    limit?: number; 
    searchTerm?: string; 
    source?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/advanced-reports/vc/${encodeURIComponent(vc)}/members`, {
        params: { page, limit, searchTerm, source }
      });
      return response.data;
    } catch (error: unknown) {
      const errorMessage = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to fetch VC members';
      return rejectWithValue(errorMessage);
    }
  }
);

export const fetchGeographicStats = createAsyncThunk(
  'advancedReports/fetchGeographicStats',
  async ({ groupBy = 'region', filters = {} }: { 
    groupBy?: 'region' | 'district' | 'community'; 
    filters?: Record<string, unknown>; 
  }, { rejectWithValue }) => {
    try {
      const response = await api.get('/advanced-reports/statistics/beneficiaries', {
        params: { groupBy, filters: JSON.stringify(filters) }
      });
      return response.data;
    } catch (error: unknown) {
      const errorMessage = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to fetch geographic statistics';
      return rejectWithValue(errorMessage);
    }
  }
);

const advancedReportsSlice = createSlice({
  name: 'advancedReports',
  initialState,
  reducers: {
    clearCIMembers: (state) => {
      state.ciMembers = [];
      state.ciInfo = null;
      state.ciMembersError = null;
      state.ciMembersPagination = null;
    },
    clearHouseholdMembers: (state) => {
      state.householdMembers = [];
      state.householdInfo = null;
      state.householdMembersError = null;
      state.householdMembersPagination = null;
    },
    clearVCMembers: (state) => {
      state.vcMembers = [];
      state.vcMembersError = null;
      state.vcMembersPagination = null;
      state.selectedVC = '';
    },
    clearGeographicStats: (state) => {
      state.geographicStats = [];
      state.statsError = null;
    },
    setSelectedGroupBy: (state, action: PayloadAction<'region' | 'district' | 'community'>) => {
      state.selectedGroupBy = action.payload;
    },
    setSelectedVC: (state, action: PayloadAction<string>) => {
      state.selectedVC = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Filter Options
    builder
      .addCase(fetchFilterOptions.pending, (state) => {
        state.filterOptionsLoading = true;
        state.filterOptionsError = null;
      })
      .addCase(fetchFilterOptions.fulfilled, (state, action) => {
        state.filterOptionsLoading = false;
        state.filterOptions = action.payload;
      })
      .addCase(fetchFilterOptions.rejected, (state, action) => {
        state.filterOptionsLoading = false;
        state.filterOptionsError = action.payload as string;
      });

    // CI Members
    builder
      .addCase(fetchCIMembers.pending, (state) => {
        state.ciMembersLoading = true;
        state.ciMembersError = null;
      })
      .addCase(fetchCIMembers.fulfilled, (state, action) => {
        state.ciMembersLoading = false;
        state.ciMembers = action.payload.data.members;
        state.ciInfo = action.payload.data.ci_info;
        state.ciMembersPagination = {
          total: action.payload.total,
          page: action.payload.page,
          limit: action.payload.limit,
          totalPages: action.payload.totalPages
        };
      })
      .addCase(fetchCIMembers.rejected, (state, action) => {
        state.ciMembersLoading = false;
        state.ciMembersError = action.payload as string;
      });

    // Household Members
    builder
      .addCase(fetchHouseholdMembers.pending, (state) => {
        state.householdMembersLoading = true;
        state.householdMembersError = null;
      })
      .addCase(fetchHouseholdMembers.fulfilled, (state, action) => {
        state.householdMembersLoading = false;
        state.householdMembers = action.payload.data.members;
        state.householdInfo = action.payload.data.household_info;
        state.householdMembersPagination = {
          total: action.payload.total,
          page: action.payload.page,
          limit: action.payload.limit,
          totalPages: action.payload.totalPages
        };
      })
      .addCase(fetchHouseholdMembers.rejected, (state, action) => {
        state.householdMembersLoading = false;
        state.householdMembersError = action.payload as string;
      });

    // VC Members
    builder
      .addCase(fetchVCMembers.pending, (state) => {
        state.vcMembersLoading = true;
        state.vcMembersError = null;
      })
      .addCase(fetchVCMembers.fulfilled, (state, action) => {
        state.vcMembersLoading = false;
        state.vcMembers = action.payload.data.members;
        state.selectedVC = action.payload.data.value_chain;
        state.vcMembersPagination = {
          total: action.payload.total,
          page: action.payload.page,
          limit: action.payload.limit,
          totalPages: action.payload.totalPages
        };
      })
      .addCase(fetchVCMembers.rejected, (state, action) => {
        state.vcMembersLoading = false;
        state.vcMembersError = action.payload as string;
      });

    // Geographic Statistics
    builder
      .addCase(fetchGeographicStats.pending, (state) => {
        state.statsLoading = true;
        state.statsError = null;
      })
      .addCase(fetchGeographicStats.fulfilled, (state, action) => {
        state.statsLoading = false;
        state.geographicStats = action.payload.data.statistics;
        state.selectedGroupBy = action.payload.groupBy;
      })
      .addCase(fetchGeographicStats.rejected, (state, action) => {
        state.statsLoading = false;
        state.statsError = action.payload as string;
      });
  },
});

export const {
  clearCIMembers,
  clearHouseholdMembers,
  clearVCMembers,
  clearGeographicStats,
  setSelectedGroupBy,
  setSelectedVC,
} = advancedReportsSlice.actions;

export default advancedReportsSlice.reducer; 