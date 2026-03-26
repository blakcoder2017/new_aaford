
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../services/api';
import { RootState } from '../store';

// --- Interfaces (no changes needed here) ---
export interface Beneficiary {
  beneficiary_id: string;
  name: string;
  sex?: string;
  Age?: number;
  Region: string;
  District: string;
  community: string;
  gh_Card_Number?: string;
  phoneNumber?: string;
  emailAddress?: string;
  householdId?: string;
  agric: string;
  nutrition:string;
  Land_holding?: string;
  type_Of_farmer?: string;
  ci_id?: string;
  qr_code_path?: string | null;
  created_at: string;
  updated_at: string;
}

interface BeneficiaryFilters {
  searchTerm: string;
  region: string;
  district: string;
  community: string;
  ci_id?: string;
  agric: string;
  nutrition: string;
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

interface BeneficiariesApiResponse {
  status: string;
  results: number;
  total: number;
  totalParticipantsInFilteredSet: number;
  totalPages: number;
  page: number;
  needsQrGeneration: boolean;
  limit: number;
  data: {
    beneficiaries: Beneficiary[];
  };
}

interface QRCodeGenerationState {
  status: 'idle' | 'in-progress' | 'success' | 'error';
  message: string;
  generatedCount: number;
  error: string | null;
}

interface BeneficiariesState {
  filteredBeneficiaries: Beneficiary[];
  beneficiaryDetails: Omit<Beneficiary, 'qrCodeGeneration'>[];
  loading: boolean;
  status: 'idle' | 'in-progress' | 'success' | 'error';
  message: string;
  error: string | null;
  filters: BeneficiaryFilters;
  totalPages: number;
  totalCount: number;
  limit: number;
  page: number;
  totalFilteredParticipants: number;
  qrCodeGeneration: QRCodeGenerationState;
  needsQrGeneration: boolean;
}


const initialState: BeneficiariesState = {
  filteredBeneficiaries: [],
  beneficiaryDetails: [],
  loading: false,
  status: 'idle',
  totalPages: 0,
  limit: 10,
  page: 1,
  message: '',
  error: null,
  needsQrGeneration: false,
  filters: {
    searchTerm: '',
    region: '',
    district: '',
    community: '',
    agric:'',
    nutrition:'',
    page: 1,
    limit: 10,
  },
  totalCount: 0,
  totalFilteredParticipants: 0,
  qrCodeGeneration: {
    status: 'idle',
    message: '',
    generatedCount: 0,
    error: null,
  },
};


// --- Helper Functions and API URL (no changes needed here) ---
const BENEFICIARIES_API_URL = '/beneficiaries';
const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const err = error as { response?: { data?: { message?: string } } };
    return err.response?.data?.message || (error as unknown as Error).message || 'An unknown network error occurred';
  }
  return error instanceof Error ? error.message : 'An unknown error occurred';
};

// --- createAsyncThunk functions ---

export const fetchBeneficiaries = createAsyncThunk(
  'beneficiaries/fetchBeneficiaries',
  async ({ filters }: { filters: Record<string, unknown> }, { rejectWithValue }) => {
    try {
      const nonEmptyFilters = Object.entries(filters).reduce<Record<string, string>>((acc, [key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          acc[key] = String(value);
        }
        return acc;
      }, {});

      const params = new URLSearchParams(nonEmptyFilters).toString();
      const requestUrl = `${BENEFICIARIES_API_URL}${params ? `?${params}` : ''}`;

      const response = await api.get(requestUrl);
      return response.data as BeneficiariesApiResponse;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);


export const fetchBeneficiaryDetails = createAsyncThunk(
  'trainingDashboard/fetchTrainingDetails',
  async (beneficiaryID: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`${BENEFICIARIES_API_URL}/${beneficiaryID}`);
      return response.data.data.trainingSession;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);


export const updateBeneficiary = createAsyncThunk(
  'beneficiaries/updateBeneficiary',
  async ({ id, ...data }: Partial<Beneficiary> & { id: string }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`${BENEFICIARIES_API_URL}/${id}`, data);
      return response.data.data.beneficiary;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

interface GenerateQRCodesResponse {
  message: string;
  generatedCount: number;
}

export const generateQRCodes = createAsyncThunk<
  GenerateQRCodesResponse,
  void,
  { state: RootState; rejectValue: string }
>('beneficiaries/generateQRCodes', async (_, { rejectWithValue, getState, dispatch }) => {
  try {
    const response = await api.post('/beneficiaries/generate-qr-codes');
    const state = getState();
    const { filters } = state.beneficiaries as BeneficiariesState;
    dispatch(fetchBeneficiaries({ filters: { ...filters } as Record<string, unknown> }));
    return response.data as GenerateQRCodesResponse;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});



const beneficiariesSlice = createSlice({
  name: 'beneficiaries',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<BeneficiaryFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
      state.filters.page = 1;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.filters.page = action.payload;
    },
    setLimit: (state, action: PayloadAction<number>) => {
      state.filters.limit = action.payload;
      state.filters.page = 1;
    },
    clearAllFilters: (state) => {
      state.filters = { ...initialState.filters };
    },
    resetState(state) {
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBeneficiaries.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.status = 'in-progress';
        state.message = '';
      })
      .addCase(fetchBeneficiaries.fulfilled, (state, action) => {
        state.loading = false;
        state.status = 'success';
        state.message = 'Loaded';
        state.filteredBeneficiaries = action.payload.data.beneficiaries;
        state.totalCount = action.payload.total;
        state.totalPages = action.payload.totalPages; // ✅ Correctly store totalPages
        state.totalFilteredParticipants = action.payload.totalParticipantsInFilteredSet;
        state.needsQrGeneration = action.payload.needsQrGeneration;
      })
      .addCase(fetchBeneficiaries.rejected, (state, action) => {
        state.loading = false;
        state.status = 'error';
        state.error = action.payload as string;
        state.message = 'Error Occurred';
        state.filteredBeneficiaries = [];
        state.totalCount = 0;
        state.totalPages = 0;
        state.totalFilteredParticipants = 0;
      })
      .addCase(generateQRCodes.pending, (state) => {
        state.qrCodeGeneration = {
          status: 'in-progress',
          message: '',
          generatedCount: 0,
          error: null,
        };
      })
      .addCase(generateQRCodes.fulfilled, (state, action) => {
        state.qrCodeGeneration = {
          status: 'success',
          message: action.payload.message,
          generatedCount: action.payload.generatedCount,
          error: null,
        };
      })
      .addCase(generateQRCodes.rejected, (state, action) => {
        state.qrCodeGeneration = {
          status: 'error',
          message: '',
          generatedCount: 0,
          error: action.payload as string,
        };
      });
  },
});

export const {
  setFilters,
  setPage,
  setLimit,
  clearAllFilters,
  resetState,
} = beneficiariesSlice.actions;

export default beneficiariesSlice.reducer;
