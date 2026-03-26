
// import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
// import { api } from '../../services/api';

// export interface Distribution {
//     id: string;
//     ben_id: string;
//     name: string;
//     region: string;
//     district: string;
//     community: string;
//     ci: string;
//     sex: string;
//     phone_number: string;
//     items: string;
//     qty: number;
//     module: string;
//     created_at: string;
//     updated_at: string;
// }

// interface DistributionFilters {
//     searchTerm: string;
//   region: string;
//   district: string;
//   community: string;
//   category: string;
//   page: number;
//   limit: number;
//   sortBy?: string;
//   sortOrder?: 'ASC' | 'DESC';
// }

// interface DistributionApiResponse {
//   status: string;
//   results: number;
//   total: number;
//   totalDistributionInFilteredSet: number;
//   totalPages: number;
//   page: number;
//   limit: number;
//   data: {
//     distribution: Distribution[];
//   };
// }

// interface DistributionState {
//     filteredDistribution: Distribution[];
//     loading: boolean;
//   status: 'idle' | 'in-progress' | 'success' | 'error';
//   message: string;
//   error: string | null;
//   filters: DistributionFilters;
//   totalPages: number;
//   totalCount: number;
//   limit: number;
//   page: number;
//   totalFilteredDistribution: number;
//   mode: 'paginated' | 'all';
// }
// const initialState: DistributionState = {
//   filteredDistribution: [],
//   loading: false,
//   status: 'idle',
//   totalPages: 0,
//   limit: 10,
//   page: 1,
//   message: '',
//   error: null,
//   filters: {
//     searchTerm: '',
//     region: '',
//     district: '',
//     category: '',
//     community: '',
//     page: 1,
//     limit: 10,
//   },
//   totalCount: 0,
//   totalFilteredDistribution: 0,

//   mode: 'paginated',
// };

// interface FetchDistributionArgs {
//   filters: Record<string, unknown>;
//   mode?: 'paginated' | 'all'; 
// }
// const DISTRIBUTION_API_URL = '/distribution';

// const getErrorMessage = (error: unknown): string => {
//   if (typeof error === 'object' && error !== null && 'response' in error) {
//     const err = error as { response?: { data?: { message?: string } } };
//     return err.response?.data?.message || (error as unknown as Error).message || 'An unknown network error occurred';
//   }
//   return error instanceof Error ? error.message : 'An unknown error occurred';
// };

// export const fetchDistribution = createAsyncThunk(
//   'distribution/fetchDistribution',
//   async (
//     { filters, mode }: FetchDistributionArgs,
//     { rejectWithValue }
//   ) => {
//    // console.log('Fetching beneficiaries with filters:', filters, 'and mode:', mode);

//     try {
//       const nonEmptyFilters = Object.entries(filters).reduce<Record<string, string>>((acc, [key, value]) => {
//         if (value !== '' && value !== null && value !== undefined) {
//           acc[key] = String(value);
//         }
//         return acc;
//       }, {});


//       if (mode === 'all') {
//         delete nonEmptyFilters.page;
//         delete nonEmptyFilters.limit;
//       }

//       const params = new URLSearchParams(nonEmptyFilters).toString();
//       const requestUrl = `${DISTRIBUTION_API_URL}${params ? `?${params}` : ''}`;

//       const response = await api.get(requestUrl);


//       return response.data as DistributionApiResponse;
//     } catch (error) {
//       return rejectWithValue(getErrorMessage(error));
//     }
//   }
// );

// const distributionSlice = createSlice({
//   name: 'distribution',
//   initialState,
//   reducers: {
//     setFilters: (state, action: PayloadAction<Partial<DistributionFilters>>) => {
//       state.filters = { ...state.filters, ...action.payload };
//       state.filters.page = 1;
//     },
//     setPage: (state, action: PayloadAction<number>) => {
//       state.filters.page = action.payload;
//     },
//     setLimit: (state, action: PayloadAction<number>) => {
//       state.filters.limit = action.payload;
//       state.filters.page = 1;
//     },
//     clearAllFilters: (state) => {
//       state.filters = { ...initialState.filters };
//     },
//     resetState(state) {
//       state.status = 'idle';
//       state.error = null;
//     },
//   },
//   extraReducers: (builder) => {
//     builder
//       .addCase(fetchDistribution.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//         state.status = 'in-progress';
//         state.message = '';
//       })
//       .addCase(fetchDistribution.fulfilled, (state, action) => {
//         state.loading = false;
//         state.status = 'success';
//         state.message = 'Loaded';
//         state.filteredDistribution = action.payload.data.distribution;
//         state.totalCount = action.payload.total;
//         state.totalFilteredDistribution = action.payload.totalDistributionInFilteredSet
//       })
//       .addCase(fetchDistribution.rejected, (state, action) => {
//         state.loading = false;
//         state.status = 'error';
//         state.error = action.payload as string;
//         state.message = 'Error Occurred';
//         state.filteredDistribution = [];
//         state.totalCount = 0;
//         state.totalFilteredDistribution = 0;
//       })
//   },
// });

// export const {
//   setFilters,
//   setPage,
//   setLimit,
//   clearAllFilters,
//   resetState,
// } = distributionSlice.actions;

// export default distributionSlice.reducer;
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../services/api';

export interface Distribution {
  id: string;
  ben_id: string;
  name: string;
  region: string;
  district: string;
  community: string;
  ci: string;
  sex: string;
  phone_number: string;
  items: string;
  qty: number;
  module: string;
  created_at: string;
  updated_at: string;
}

interface DistributionFilters {
  searchTerm: string;
  region: string;
  district: string;
  community: string;
  category: string;
  page: number;
  limit: number;
}

interface DistributionApiResponse {
  status: string;
  results: number;
  total: number;
  totalPages: number;
  page: number;
  limit: number;
  data: {
    distribution: Distribution[];
  };
}

interface DistributionState {
  filteredDistribution: Distribution[];
  loading: boolean;
  error: string | null;
  filters: DistributionFilters;
  totalPages: number;
  totalCount: number;
}

const initialState: DistributionState = {
  filteredDistribution: [],
  loading: false,
  error: null,
  totalPages: 0,
  totalCount: 0,
  filters: {
    searchTerm: '',
    region: '',
    district: '',
    category: '',
    community: '',
    page: 1,
    limit: 10,
  },
};

interface FetchDistributionArgs {
  filters: Record<string, unknown>;
}

const DISTRIBUTION_API_URL = '/distribution';

const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const err = error as { response?: { data?: { message?: string } } };
    return err.response?.data?.message || (error as unknown as Error).message || 'An unknown network error occurred';
  }
  return error instanceof Error ? error.message : 'An unknown error occurred';
};

export const fetchDistribution = createAsyncThunk(
  'distribution/fetchDistribution',
  async ({ filters }: FetchDistributionArgs, { rejectWithValue }) => {
    try {
      const nonEmptyFilters = Object.entries(filters).reduce<Record<string, string>>((acc, [key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          acc[key] = String(value);
        }
        return acc;
      }, {});

      // ❌ The problematic 'mode' logic has been removed.

      const params = new URLSearchParams(nonEmptyFilters).toString();
      const requestUrl = `${DISTRIBUTION_API_URL}${params ? `?${params}` : ''}`;

      const response = await api.get(requestUrl);
      return response.data as DistributionApiResponse;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const distributionSlice = createSlice({
  name: 'distribution',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<DistributionFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
      state.filters.page = 1;
    },
    clearAllFilters: (state) => {
      state.filters = { ...initialState.filters };
    },
    resetState(state) {
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDistribution.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDistribution.fulfilled, (state, action: PayloadAction<DistributionApiResponse>) => {
        state.loading = false;
        state.filteredDistribution = action.payload.data.distribution;
        state.totalCount = action.payload.total;
        state.totalPages = action.payload.totalPages; // ✅ Correctly update totalPages
      })
      .addCase(fetchDistribution.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.filteredDistribution = [];
        state.totalCount = 0;
        state.totalPages = 0;
      });
  },
});

export const {
  setFilters,
  clearAllFilters,
  resetState,
} = distributionSlice.actions;

export default distributionSlice.reducer;