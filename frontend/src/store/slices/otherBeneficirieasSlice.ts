
// import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit'; // Ensure PayloadAction is imported
// import { api } from '../../services/api';

// interface OtherBeneficiary { // Renamed from OtherBeneficiaries to singular for clarity
//   participant_id: string;
//   name: string;
//   sex: string;
//   community: string;
//   organization: string | null; // Can be null based on your response
//   position: string;
//   telephone: string;
//   email: string;
// }

// interface OtherBeneficiariesFilters {
//   searchTerm: string;
//   community: string;
//   page: number;
//   limit: number;
//   sortBy?: string;
//   sortOrder?: 'ASC' | 'DESC';
// }

// interface OtherBeneficiariesResponse {
//   status: string;
//   results: number;
//   total: number;
//   totalPages: number;
//   page: number;
//   limit: number;
//   // --- CRITICAL FIX 1: Change key from 'otherBeneficiaries' to 'participants' ---
//   data: {
//     participants: OtherBeneficiary[]; // <--- MATCHES BACKEND RESPONSE
//   }
// }

// interface OtherBeneficiariesState {
//   otherBeneficiaries: OtherBeneficiary[]; // This holds the data in your state
//   filters: OtherBeneficiariesFilters;
//   loading: boolean;
//   error: string | null;
//   totalPages: number;
//   totalCount: number;
//   limit: number;
//   page: number;
//   mode: 'paginated' | 'all';
// }

// const initialState: OtherBeneficiariesState = {
//   otherBeneficiaries: [],
//   filters: {
//     searchTerm: '',
//     community: '',
//     page: 1,
//     limit: 10,
//   },
//   loading: false,
//   error: null,
//   limit: 10,
//   page: 1,
//   totalCount: 0,
//   totalPages: 0,
//   mode: 'paginated'
// }

// interface OtherArgs {
//   filters: Record<string, unknown>;
//   mode?: 'paginated' | 'all';
// }

// const getErrorMessage = (error: unknown): string => {
//   if (typeof error === 'object' && error !== null && 'response' in error) {
//     const err = error as { response?: { data?: { message?: string } } };
//     return err.response?.data?.message || (error as unknown as Error).message || 'An unknown network error occurred';
//   }
//   return error instanceof Error ? error.message : 'An unknown error occurred';
// };

// export const fetchOtherBeneficiaries = createAsyncThunk(
//   'otherBeneficiaries/fetchOtherBeneficiaries',
//   async ({ filters, mode }: OtherArgs, { rejectWithValue }) => {
//     const nonEmptyFilters = Object.entries(filters).reduce<Record<string, string>>((acc, [key, value]) => {
//       if (value !== '' && value !== null && value !== undefined) {
//         acc[key] = String(value);
//       }
//       return acc;
//     }, {});

//     if (mode === 'all') {
//       delete nonEmptyFilters.page;
//       delete nonEmptyFilters.limit;
//     }
//     const params = new URLSearchParams(nonEmptyFilters).toString();
//     const endPoint = '/other-participants'

//     const requestUrl = `${endPoint}${params ? `?${params}` : ''}`;

//     const response = await api.get(requestUrl);
//     return response.data as OtherBeneficiariesResponse;
//   }
// );

// const otherBeneficiariesSlice = createSlice({
//   name: 'otherBeneficiaries',
//   initialState,
//   reducers: {
//     clearAllFilters: (state) => {
//       state.filters = { ...initialState.filters };
//       state.page = 1; // Reset page when clearing filters
//       state.mode = 'paginated'; // Reset mode
//     },
//     resetState(state) {
//       // Consider a more comprehensive reset here if needed for clean state
//       state.loading = false;
//       state.error = null;
//       state.otherBeneficiaries = [];
//       state.totalCount = 0;
//       state.totalPages = 0;
//       state.page = 1;
//     },
//     // Optional: Add setPage action if you want to allow direct page manipulation from component
//     setPage(state, action: PayloadAction<number>) {
//       state.page = action.payload;
//     }
//   },
//   extraReducers: (builder) => {
//     builder
//       .addCase(fetchOtherBeneficiaries.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(fetchOtherBeneficiaries.fulfilled, (state, action: PayloadAction<OtherBeneficiariesResponse>) => {
//         state.loading = false;
//         state.error = null; // Clear any previous error

//         // --- CRITICAL FIX 2: Access 'participants' array from payload ---
//         state.otherBeneficiaries = action.payload.data.participants; // <--- MATCHES BACKEND RESPONSE
//         // --- CRITICAL FIX 3: Update pagination meta-data ---
//         state.totalCount = action.payload.total;
//         state.page = action.payload.page;
//         state.limit = action.payload.limit;
//         state.totalPages = action.payload.totalPages;
//       })
//       .addCase(fetchOtherBeneficiaries.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload as string || action.error.message || 'Failed to fetch other beneficiaries';
//         // Clear data and pagination meta on rejection to avoid stale data
//         state.otherBeneficiaries = [];
//         state.totalCount = 0;
//         state.totalPages = 0;
//         state.page = 1;
//       });
//   }
// })

// export const { resetState: resetOtherBeneficiariesState, clearAllFilters, setPage } = otherBeneficiariesSlice.actions;

// export default otherBeneficiariesSlice.reducer;

import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../services/api';

// --- Interfaces ---
export interface OtherBeneficiary {
  participant_id: string;
  name: string;
  sex: string;
  community: string;
  organization: string | null;
  position: string;
  telephone: string;
  email: string;
}

interface OtherBeneficiariesFilters {
  searchTerm: string;
  community: string;
  page: number;
  limit: number;
}

interface OtherBeneficiariesResponse {
  status: string;
  results: number;
  total: number;
  totalPages: number;
  page: number;
  limit: number;
  data: {
    participants: OtherBeneficiary[]; // Matches backend response key
  }
}

interface OtherBeneficiariesState {
  otherBeneficiaries: OtherBeneficiary[];
  filters: OtherBeneficiariesFilters;
  loading: boolean;
  error: string | null;
  totalPages: number;
  totalCount: number;
}

const initialState: OtherBeneficiariesState = {
  otherBeneficiaries: [],
  filters: {
    searchTerm: '',
    community: '',
    page: 1,
    limit: 20, // Default limit
  },
  loading: false,
  error: null,
  totalCount: 0,
  totalPages: 0,
};

// --- Async Thunk ---
interface FetchOtherBeneficiariesArgs {
  filters: Record<string, unknown>;
}

const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const err = error as { response?: { data?: { message?: string } } };
    return err.response?.data?.message || (error as unknown as Error).message || 'An unknown network error occurred';
  }
  return error instanceof Error ? error.message : 'An unknown error occurred';
};

export const fetchOtherBeneficiaries = createAsyncThunk(
  'otherBeneficiaries/fetchOtherBeneficiaries',
  async ({ filters }: FetchOtherBeneficiariesArgs, { rejectWithValue }) => {
    try {
        const nonEmptyFilters = Object.entries(filters).reduce<Record<string, string>>((acc, [key, value]) => {
            if (value !== '' && value !== null && value !== undefined) {
                acc[key] = String(value);
            }
            return acc;
        }, {});

        // ❌ The problematic 'mode' logic has been removed.
        // Page and limit will now always be sent.

        const params = new URLSearchParams(nonEmptyFilters).toString();
        const requestUrl = `/other-participants?${params}`;

        const response = await api.get(requestUrl);
        return response.data as OtherBeneficiariesResponse;
    } catch (error) {
        return rejectWithValue(getErrorMessage(error));
    }
  }
);

// --- Slice Definition ---
const otherBeneficiariesSlice = createSlice({
  name: 'otherBeneficiaries',
  initialState,
  reducers: {
    clearAllFilters: (state) => {
      state.filters = { ...initialState.filters };
    },
    resetState: (state) => {
      Object.assign(state, initialState);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOtherBeneficiaries.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOtherBeneficiaries.fulfilled, (state, action: PayloadAction<OtherBeneficiariesResponse>) => {
        state.loading = false;
        state.otherBeneficiaries = action.payload.data.participants; // ✅ Correctly access 'participants'
        state.totalCount = action.payload.total;
        state.totalPages = action.payload.totalPages; // ✅ Correctly update totalPages
      })
      .addCase(fetchOtherBeneficiaries.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to fetch other beneficiaries';
        state.otherBeneficiaries = [];
        state.totalCount = 0;
        state.totalPages = 0;
      });
  }
});

export const { resetState: resetOtherBeneficiariesState, clearAllFilters } = otherBeneficiariesSlice.actions;
export default otherBeneficiariesSlice.reducer;
