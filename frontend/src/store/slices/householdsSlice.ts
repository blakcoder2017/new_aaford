
// import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
// import { api } from '../../services/api';

// interface Household {
//   household_id: string;
//   Name_of_Household_head: string;
//   Sex: string;
//   Household_size:number;
//   vc: string;
// }

// interface HouseholdFilters {
//   searchTerm: string;
//   page: number;
//   limit: number;
//   vc: string;
//   sortBy?: string;
//   sortOrder?: 'ASC' | 'DESC';
// }

// interface HouseholdsState {
//   filteredHouseholds: Household[];
//   loading: boolean;
//   error: string | null;
//   totalCount: number;
//   page: number;
//   limit: number;
//   filters: HouseholdFilters;
//   sortBy?: string;
//   sortOrder?: 'ASC' | 'DESC';
//   mode: 'paginated' | 'all';
//    status: 'idle' | 'in-progress' | 'success' | 'error';
//   message: string;
// }

// const initialState: HouseholdsState = {
//   filteredHouseholds: [],
//   loading: false,
//   error: null,
//   page: 1,
//   limit: 10,
//   status: 'idle',
//   totalCount: 0,
//   filters: {
//     searchTerm: '',
//     vc: '',
//     page: 1,
//     limit: 10,
//   },
//   message: '',
//   sortBy: undefined,
//   sortOrder: undefined,
//     mode: 'paginated',
// };

// interface FetchHouseholdsResponse {
//  status: string;
//  results: number;
//   total: number;
//   page: number;
//   limit: number;
//   totalPages: number;
//    data:{
//     households: Household[];
//   }
// }


// interface FetchHouseholdsParams {
//   filters: Record<string, unknown>;
//   mode?: 'paginated' | 'all'; 
// }


// const HOUSEHOLD_API_URL ='/households';
// const getErrorMessage = (error: unknown): string => {
//   if (typeof error === 'object' && error !== null && 'response' in error) {
//     const err = error as { response?: { data?: { message?: string } } };
//     return err.response?.data?.message || (error as unknown as Error).message || 'An unknown network error occurred';
//   }
//   return error instanceof Error ? error.message : 'An unknown error occurred';
// };

// export const fetchHouseholds = createAsyncThunk(
//   'households/fetchHouseholds',
//   async (
//     { filters, mode }: FetchHouseholdsParams, 
//     { rejectWithValue }
//   ) => {
//     try {
//          const nonEmptyFilters = Object.entries(filters).reduce<Record<string, string>>((acc, [key, value]) => {
//         if (value !== '' && value !== null && value !== undefined) {
//           acc[key] = String(value);
//         }
//         return acc;
//       }, {});

//      if (mode === 'all') {
//         delete nonEmptyFilters.page;
//         delete nonEmptyFilters.limit;
//       }

//          const params = new URLSearchParams(nonEmptyFilters).toString();
//       const requestUrl = `${HOUSEHOLD_API_URL}${params ? `?${params}` : ''}`;

//      const response = await api.get(requestUrl);

//       return response.data as FetchHouseholdsResponse;
//     } catch (error: unknown) {
//       return rejectWithValue(getErrorMessage(error));
//     }
//   }
// );

// const householdsSlice = createSlice({
//   name: 'households',
//   initialState,
//   reducers: {

//     resetState(state) {
//       state.status = 'idle';
//       state.error = null;
//     },
//   },
//   extraReducers: (builder) => {
//     builder
//       .addCase(fetchHouseholds.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//         state.status = 'in-progress';
//         state.message = '';
//       })
//       .addCase(fetchHouseholds.fulfilled, (state, action) => {
//         state.loading = false;
//         state.filteredHouseholds = action.payload.data.households;
//         state.status = 'success';
//         state.message = 'Loaded';
//         state.totalCount = action.payload.total;
//       })
//       .addCase(fetchHouseholds.rejected, (state, action) => {
//         state.loading = false;
//         state.status = 'error';
//         state.message = 'Failed to load households';
//         state.error = action.error.message || 'Failed to fetch households';
//       });
//   },
// });

// export const { resetState } = householdsSlice.actions;
// export default householdsSlice.reducer;
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../services/api';

interface Household {
  household_id: string;
  Name_of_Household_head: string;
  Sex: string;
  Household_size: number;
  vc: string;
}

interface HouseholdFilters {
  searchTerm: string;
  page: number;
  limit: number;
  vc: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

interface HouseholdsState {
  filteredHouseholds: Household[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  totalPages: number; // ✅ Added to store total pages from API
  page: number;
  limit: number;
  filters: HouseholdFilters;
  status: 'idle' | 'in-progress' | 'success' | 'error';
  message: string;
}

const initialState: HouseholdsState = {
  filteredHouseholds: [],
  loading: false,
  error: null,
  page: 1,
  limit: 10,
  status: 'idle',
  totalCount: 0,
  totalPages: 0, // ✅ Initialized
  filters: {
    searchTerm: '',
    vc: '',
    page: 1,
    limit: 10,
  },
  message: '',
};

interface FetchHouseholdsResponse {
  status: string;
  results: number;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  data: {
    households: Household[];
  }
}

interface FetchHouseholdsParams {
  filters: Record<string, unknown>;
}

const HOUSEHOLD_API_URL = '/households';

const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const err = error as { response?: { data?: { message?: string } } };
    return err.response?.data?.message || (error as unknown as Error).message || 'An unknown network error occurred';
  }
  return error instanceof Error ? error.message : 'An unknown error occurred';
};

export const fetchHouseholds = createAsyncThunk(
  'households/fetchHouseholds',
  async ({ filters }: FetchHouseholdsParams, { rejectWithValue }) => {
    try {
      const nonEmptyFilters = Object.entries(filters).reduce<Record<string, string>>((acc, [key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          acc[key] = String(value);
        }
        return acc;
      }, {});

      // ❌ The problematic 'mode' logic has been removed.

      const params = new URLSearchParams(nonEmptyFilters).toString();
      const requestUrl = `${HOUSEHOLD_API_URL}${params ? `?${params}` : ''}`;

      const response = await api.get(requestUrl);

      return response.data as FetchHouseholdsResponse;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const householdsSlice = createSlice({
  name: 'households',
  initialState,
  reducers: {
    resetState(state) {
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHouseholds.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.status = 'in-progress';
      })
      .addCase(fetchHouseholds.fulfilled, (state, action) => {
        state.loading = false;
        state.filteredHouseholds = action.payload.data.households;
        state.status = 'success';
        state.totalCount = action.payload.total;
        state.totalPages = action.payload.totalPages; // ✅ State is updated with the correct total pages
      })
      .addCase(fetchHouseholds.rejected, (state, action) => {
        state.loading = false;
        state.status = 'error';
        state.error = action.error.message || 'Failed to fetch households';
      });
  },
});

export const { resetState } = householdsSlice.actions;
export default householdsSlice.reducer;