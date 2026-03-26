

// import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'; // Ensure PayloadAction is imported
// import { api } from '../../services/api';

// // ... (other interfaces - ensure these match your API response fields exactly)
// interface CommunityInstitution {
//   ci_id: string;
//   Name: string; // Corrected to 'Name' based on your table
//   Type_of_CI: string; // Corrected to 'Type_of_CI' based on your table
//   Region: string; // Corrected to 'Region'
//   District: string; // Corrected to 'District'
//   Community: string; // Corrected to 'Community'
//   Main_language?: string; // Corrected to 'Main_language' based on your table
//   Operational_area?: string; // Add if it exists in your data
// }

// interface CommunityInstitutionsFilters {
//   searchTerm: string;
//   region: string;
//   district: string;
//   community: string;
//   type: string; // Add type filter
//   page: number;
//   limit: number;
//   sortBy?: string;
//   sortOrder?: 'ASC' | 'DESC';
// }

// interface CIApiResponse {
//   status: string;
//   results: number; // Items on current page
//   total: number; // Total items across all pages
//   page: number; // Current page number from API
//   limit: number; // Limit per page from API
//   totalPages: number; // Total pages from API
//   data: {
//     communityInstitutions: CommunityInstitution[];
//   };
// }

// interface CommunityInstitutionsState {
//   communityInstitutions: CommunityInstitution[];
//   filters: CommunityInstitutionsFilters;
//   loading: boolean;
//   error: string | null;
//   totalPages: number;
//   totalCount: number;
//   limit: number;
//   page: number;
//   mode: 'paginated' | 'all';
// }

// const initialState: CommunityInstitutionsState = {
//   communityInstitutions: [],
//   filters: {
//     searchTerm: '',
//     region: '',
//     district: '',
//     community: '',
//     type: '', // Initialize type filter
//     page: 1,
//     limit: 10,
//   },
//   loading: false,
//   error: null,
//   totalPages: 0,
//   limit: 10,
//   page: 1,
//   totalCount: 0,
//   mode: 'paginated',
// };

// interface FetchHouseholdsArgs { // This name is confusing, should be FetchCommunityInstitutionsArgs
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


// export const fetchCommunityInstitutions = createAsyncThunk(
//   'communityInstitutions/fetchCommunityInstitutions',
//   async (  { filters, mode }: FetchHouseholdsArgs, // Consider renaming FetchHouseholdsArgs
//     { rejectWithValue }) => {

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
//       const endPoint = '/community-institutions'

//       const requestUrl = `${endPoint}${params ? `?${params}` : ''}`;

//     const response = await api.get(requestUrl);
//     return response.data as CIApiResponse;
//   }
// );

// const communityInstitutionsSlice = createSlice({
//   name: 'communityInstitutions',
//   initialState,
//   reducers: {
//        clearAllFilters: (state) => {
//           state.filters = { ...initialState.filters };
//           state.page = 1; // Also reset page when clearing filters
//           state.mode = 'paginated'; // Reset mode
//         },
//         resetState(state) {
//           // This should ideally reset to initial state, but if you want to keep some filters etc.
//           // you might need to be more specific. For now, matching previous.
//           state.loading = false;
//           state.error = null;
//           // You might want to reset other state parts here if `resetState` is meant to be comprehensive.
//         },
//         // Action to update page directly from component if needed (though useEffect handles it now)
//         setPage(state, action: PayloadAction<number>) {
//           state.page = action.payload;
//         },
//   },
//   extraReducers: (builder) => {
//     builder
//       .addCase(fetchCommunityInstitutions.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(fetchCommunityInstitutions.fulfilled, (state, action: PayloadAction<CIApiResponse>) => {
//         state.loading = false;
//         state.error = null; // Clear any previous errors

//         // --- CRITICAL FIX: UPDATE PAGINATION-RELATED STATE ---
//         state.communityInstitutions = action.payload.data.communityInstitutions;
//         state.totalCount = action.payload.total;
//         state.page = action.payload.page; // Update current page from API response
//         state.limit = action.payload.limit; // Update limit from API response
//         state.totalPages = action.payload.totalPages; // Update total pages from API response
//         // --- END CRITICAL FIX ---
//       })
//       .addCase(fetchCommunityInstitutions.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.error.message || 'Failed to fetch community institutions';
//         // When rejected, reset relevant data to avoid showing stale data if an error occurs on a subsequent fetch
//         state.communityInstitutions = [];
//         state.totalCount = 0;
//         state.totalPages = 0;
//         state.page = 1;
//       });
//   },
// });

// // Export setPage action if you added it
// export const { resetState, clearAllFilters, setPage } = communityInstitutionsSlice.actions;

// export default communityInstitutionsSlice.reducer;

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../services/api';

// --- Interfaces ---
interface CommunityInstitution {
  ci_id: string;
  Name: string;
  Type_of_CI: string;
  Region: string;
  District: string;
  Community: string;
  Main_language?: string;
  Operational_area?: string;
}

interface CommunityInstitutionsFilters {
  searchTerm: string;
  region: string;
  district: string;
  community: string;
  type: string;
  page: number;
  limit: number;
}

interface CIApiResponse {
  status: string;
  results: number;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  data: {
    communityInstitutions: CommunityInstitution[];
  };
}

interface CommunityInstitutionsState {
  communityInstitutions: CommunityInstitution[];
  filters: CommunityInstitutionsFilters;
  loading: boolean;
  error: string | null;
  totalPages: number;
  totalCount: number;
}

const initialState: CommunityInstitutionsState = {
  communityInstitutions: [],
  filters: {
    searchTerm: '',
    region: '',
    district: '',
    community: '',
    type: '',
    page: 1,
    limit: 10,
  },
  loading: false,
  error: null,
  totalPages: 0,
  totalCount: 0,
};

// Correctly named interface for the thunk arguments
interface FetchCommunityInstitutionsArgs {
  filters: Record<string, unknown>;
}

const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const err = error as { response?: { data?: { message?: string } } };
    return err.response?.data?.message || (error as unknown as Error).message || 'An unknown network error occurred';
  }
  return error instanceof Error ? error.message : 'An unknown error occurred';
};

export const fetchCommunityInstitutions = createAsyncThunk(
  'communityInstitutions/fetchCommunityInstitutions',
  async ({ filters }: FetchCommunityInstitutionsArgs, { rejectWithValue }) => {
    try {
      const nonEmptyFilters = Object.entries(filters).reduce<Record<string, string>>((acc, [key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          acc[key] = String(value);
        }
        return acc;
      }, {});

      // ❌ The problematic 'mode' logic has been removed.
      // The page and limit will now always be sent to the API.

      const params = new URLSearchParams(nonEmptyFilters).toString();
      const requestUrl = `/community-institutions${params ? `?${params}` : ''}`;

      const response = await api.get(requestUrl);
      return response.data as CIApiResponse;
    } catch (error) {
        return rejectWithValue(getErrorMessage(error));
    }
  }
);

const communityInstitutionsSlice = createSlice({
  name: 'communityInstitutions',
  initialState,
  reducers: {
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
      .addCase(fetchCommunityInstitutions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCommunityInstitutions.fulfilled, (state, action: PayloadAction<CIApiResponse>) => {
        state.loading = false;
        state.communityInstitutions = action.payload.data.communityInstitutions;
        state.totalCount = action.payload.total;
        state.totalPages = action.payload.totalPages; // ✅ Correctly update totalPages from the API response
      })
      .addCase(fetchCommunityInstitutions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to fetch community institutions';
        state.communityInstitutions = [];
        state.totalCount = 0;
        state.totalPages = 0;
      });
  },
});

export const { resetState, clearAllFilters } = communityInstitutionsSlice.actions;
export default communityInstitutionsSlice.reducer;