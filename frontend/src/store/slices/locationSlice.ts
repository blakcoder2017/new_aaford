// import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
// import { api } from '../../services/api';

// interface Locations {
//     location_id: string;
//     region: string;
//     district: string;
//     operational_area: string;
//     community: string;
//     training_module: string;
// }

// interface Region {
//     region: string;
// }

// interface Training_Module {
//     training_module: string;
// }

// interface District {
//     district: string;
// }

// interface Operational_Area {
//     operational_area: string;
// }

// interface Community {
//     community: string;
// }

// interface LocationResponse {
//     status: string;
//     results: number;
//     data: {
//         regions: Region[],
//         districts: District[],
//         operational_areas: Operational_Area[],
//         community: Community[],
//         training_module: Training_Module[]
//     }
// }

// interface LocationState {
//     status: string | null;
//     results: number | null;
//     regions: Region[];
//     districts: District[];
//     operational_areas: Operational_Area[];
//     communities: Community[];
//     training_module: Training_Module[];
//     loading: boolean;
//     error: string | null;
// }

// const initialState: LocationState = {
//     status: null,
//     results: null,
//     regions: [],
//     districts: [],
//     operational_areas: [],
//     communities: [],
//     training_module: [],
//     loading: false,
//     error: null,
// }

// const REGION_URL = '/locations/regions';
// const DISTRICT_URL = '/locations/districts';
// const AREAL_URL = '/locations/operational_areas';
// const COMMUNITIES_URL = '/locations/communities';
// const MODULE_URL = '/modules/all'

// const getErrorMessage = (error: unknown): string => {
//   if (typeof error === "object" && error !== null && "response" in error && 
//       typeof (error as { response?: { data?: { message?: string } } }).response === "object") {
//     const err = error as { response?: { data?: { message?: string } } };
//     return err.response?.data?.message || (error as unknown as Error).message || "An unknown network error occurred";
//   }
//   return error instanceof Error ? error.message : "An unknown error occurred";
// };

// export const fetchRegions = createAsyncThunk(
//     'locations/fetchRegions',
//     async (_, { rejectWithValue } ) => {
//         try{
//             const response = await api.get(REGION_URL);
//             return response.data.data.regions;
//         } catch (error) {
//             return rejectWithValue(getErrorMessage(error));
//         }
//     }
// );

// export const fetchModule = createAsyncThunk(
//     'locations/fetchModule',
//     async (_, { rejectWithValue } ) => {
//         try{
//             const response = await api.get(MODULE_URL);
//             return response.data.data.training_modules;
//         } catch(error){
//             return rejectWithValue(getErrorMessage(error))
//         }
//     }
// )

// export const fetchDistricts = createAsyncThunk(
//     'locations/fetchDistricts',
//     async (_, { rejectWithValue }) => {
//         try {
//             const response = await api.get(DISTRICT_URL);
//             return response.data.data.districts;
//         } catch (error) {
//             return rejectWithValue(getErrorMessage(error));
//         }
//     }
// );

// export const fetchOperationalAreas = createAsyncThunk(
//     'locations/fetchOperationalAreas',
//     async (_, { rejectWithValue }) => {
//         try {
//             const response = await api.get(AREAL_URL);
//             return response.data.data.operational_areas;
//         } catch (error) {
//             return rejectWithValue(getErrorMessage(error));
//         }
//     }
// );

// export const fetchCommunities = createAsyncThunk(
//     'locations/fetchCommunities',
//     async (_, { rejectWithValue }) => {
//         try {
//             const response = await api.get(COMMUNITIES_URL);
//             return response.data.data.communities;
//         } catch (error) {
//             return rejectWithValue(getErrorMessage(error));
//         }
//     }
// );

// const locationSlice = createSlice({
//     name: 'locations',
//     initialState,
//     reducers: {
//         resetLocation: () => initialState,
//     },
//     extraReducers: (builder) => {
//         builder
//             // Regions
//             .addCase(fetchRegions.pending, (state) => {
//                 state.loading = true;
//                 state.error = null;
//             })
//             .addCase(fetchRegions.fulfilled, (state, action: PayloadAction<Region[]>) => {
//                 state.loading = false;
//                 state.regions = action.payload;
//                 state.error = null;
//             })
//             .addCase(fetchRegions.rejected, (state, action) => {
//                 state.loading = false;
//                 state.error = action.payload as string;
//             })
//             // Districts
//             .addCase(fetchDistricts.pending, (state) => {
//                 state.loading = true;
//                 state.error = null;
//             })
//             .addCase(fetchDistricts.fulfilled, (state, action: PayloadAction<District[]>) => {
//                 state.loading = false;
//                 state.districts = action.payload;
//                 state.error = null;
//             })
//             .addCase(fetchDistricts.rejected, (state, action) => {
//                 state.loading = false;
//                 state.error = action.payload as string;
//             })
//             // Operational Areas
//             .addCase(fetchOperationalAreas.pending, (state) => {
//                 state.loading = true;
//                 state.error = null;
//             })
//             .addCase(fetchOperationalAreas.fulfilled, (state, action: PayloadAction<Operational_Area[]>) => {
//                 state.loading = false;
//                 state.operational_areas = action.payload;
//                 state.error = null;
//             })
//             .addCase(fetchOperationalAreas.rejected, (state, action) => {
//                 state.loading = false;
//                 state.error = action.payload as string;
//             })
//             // Communities
//             .addCase(fetchCommunities.pending, (state) => {
//                 state.loading = true;
//                 state.error = null;
//             })
//             .addCase(fetchCommunities.fulfilled, (state, action: PayloadAction<Community[]>) => {
//                 state.loading = false;
//                 state.communities = action.payload;
//                 state.error = null;
//             })
//             .addCase(fetchCommunities.rejected, (state, action) => {
//                 state.loading = false;
//                 state.error = action.payload as string;
//             })
//             // Modules
//             .addCase(fetchModule.pending, (state) => {
//                 state.loading = true;
//                 state.error = null;
//             })
//             .addCase(fetchModule.fulfilled, (state, action: PayloadAction<Training_Module[]>) => {
//                 state.loading = false;
//                 state.error = null;
//                 state.training_module = action.payload;
//                 // You can handle module data here if you add it to the state
//             })
//             .addCase(fetchModule.rejected, (state, action) => {
//                 state.loading = false;
//                 state.error = action.payload as string;
//             });
//     },
// });

// export const { resetLocation } = locationSlice.actions;
// export default locationSlice.reducer;

// src/store/slices/locationSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { api } from '../../services/api';

// --- Interfaces ---
interface Region {
  region: string;
}

interface District {
  district: string;
}

interface Operational_Area {
  operational_area: string;
}

interface Community {
  community: string;
}

interface Training_Module {
  training_module: string;
}

// --- State Interface ---
interface LocationState {
  regions: Region[];
  districts: District[];
  operational_areas: Operational_Area[];
  communities: Community[];
  training_module: Training_Module[];
  loading: {
    regions: boolean;
    districts: boolean;
    areas: boolean;
    communities: boolean;
    modules: boolean;
  };
  fetched: {
    regions: boolean;
    districts: boolean;
    areas: boolean;
    communities: boolean;
    modules: boolean;
  };
  error: string | null;
}

// --- Initial State ---
const initialState: LocationState = {
  regions: [],
  districts: [],
  operational_areas: [],
  communities: [],
  training_module: [],
  loading: {
    regions: false,
    districts: false,
    areas: false,
    communities: false,
    modules: false,
  },
  fetched: {
    regions: false,
    districts: false,
    areas: false,
    communities: false,
    modules: false,
  },
  error: null,
};

// --- API Endpoints ---
const REGION_URL = '/locations/regions';
const DISTRICT_URL = '/locations/districts';
const AREAL_URL = '/locations/operational_areas';
const COMMUNITIES_URL = '/locations/communities';
const MODULE_URL = '/modules/all';

// --- Error Parser ---
const getErrorMessage = (error: unknown): string => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as { response?: { data?: { message?: string } } }).response === "object"
  ) {
    const err = error as { response?: { data?: { message?: string } } };
    return err.response?.data?.message || (error as unknown as Error).message || "An unknown network error occurred";
  }
  return error instanceof Error ? error.message : "An unknown error occurred";
};

// --- Async Thunks ---
export const fetchRegions = createAsyncThunk(
  'locations/fetchRegions',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(REGION_URL);
      return response.data.data.regions;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchDistricts = createAsyncThunk(
  'locations/fetchDistricts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(DISTRICT_URL);
      return response.data.data.districts;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchOperationalAreas = createAsyncThunk(
  'locations/fetchOperationalAreas',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(AREAL_URL);
      return response.data.data.operational_areas;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchCommunities = createAsyncThunk(
  'locations/fetchCommunities',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(COMMUNITIES_URL);
      return response.data.data.communities;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchModule = createAsyncThunk(
  'locations/fetchModule',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(MODULE_URL);
      return response.data.data.training_modules;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// --- Slice ---
const locationSlice = createSlice({
  name: 'locations',
  initialState,
  reducers: {
    resetLocation: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // Regions
      .addCase(fetchRegions.pending, (state) => {
        state.loading.regions = true;
        state.error = null;
      })
      .addCase(fetchRegions.fulfilled, (state, action: PayloadAction<Region[]>) => {
        state.loading.regions = false;
        state.regions = action.payload;
        state.fetched.regions = true;
      })
      .addCase(fetchRegions.rejected, (state, action) => {
        state.loading.regions = false;
        state.error = action.payload as string;
      })

      // Districts
      .addCase(fetchDistricts.pending, (state) => {
        state.loading.districts = true;
        state.error = null;
      })
      .addCase(fetchDistricts.fulfilled, (state, action: PayloadAction<District[]>) => {
        state.loading.districts = false;
        state.districts = action.payload;
        state.fetched.districts = true;
      })
      .addCase(fetchDistricts.rejected, (state, action) => {
        state.loading.districts = false;
        state.error = action.payload as string;
      })

      // Operational Areas
      .addCase(fetchOperationalAreas.pending, (state) => {
        state.loading.areas = true;
        state.error = null;
      })
      .addCase(fetchOperationalAreas.fulfilled, (state, action: PayloadAction<Operational_Area[]>) => {
        state.loading.areas = false;
        state.operational_areas = action.payload;
        state.fetched.areas = true;
      })
      .addCase(fetchOperationalAreas.rejected, (state, action) => {
        state.loading.areas = false;
        state.error = action.payload as string;
      })

      // Communities
      .addCase(fetchCommunities.pending, (state) => {
        state.loading.communities = true;
        state.error = null;
      })
      .addCase(fetchCommunities.fulfilled, (state, action: PayloadAction<Community[]>) => {
        state.loading.communities = false;
        state.communities = action.payload;
        state.fetched.communities = true;
      })
      .addCase(fetchCommunities.rejected, (state, action) => {
        state.loading.communities = false;
        state.error = action.payload as string;
      })

      // Modules
      .addCase(fetchModule.pending, (state) => {
        state.loading.modules = true;
        state.error = null;
      })
      .addCase(fetchModule.fulfilled, (state, action: PayloadAction<Training_Module[]>) => {
        state.loading.modules = false;
        state.training_module = action.payload;
        state.fetched.modules = true;
      })
      .addCase(fetchModule.rejected, (state, action) => {
        state.loading.modules = false;
        state.error = action.payload as string;
      });
  },
});

export const { resetLocation } = locationSlice.actions;
export default locationSlice.reducer;
