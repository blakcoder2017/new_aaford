
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../services/api'; // Your Axios API instance
import { RootState } from '../store'; // For typing useSelector in components

// Define the shape of the user object that comes with the token
interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  mustChangePassword?: boolean; 
  createAt: string;
}

// Define the shape of the login API response
interface LoginApiResponse {
  status: string;
  token: string;
  data: {
    user: AuthUser;
  };
}

// Define the shape of the auth slice state
interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  token: localStorage.getItem('authToken') || null, // Initialize from localStorage
  user: null, // User data will be loaded after successful login or from fetchMe
  isAuthenticated: !!localStorage.getItem('authToken'), // Derived from token presence
  loading: false,
  error: null,
};

// Helper for consistent error message extraction
const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const err = error as { response?: { data?: { message?: string } } };
    return err.response?.data?.message || (error as unknown as Error).message || 'An unknown network error occurred';
  }
  return error instanceof Error ? error.message : 'An unknown error occurred';
};


// --- Async Thunks ---

// Thunk for user login
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await api.post<LoginApiResponse>('/login', credentials); // Your backend login endpoint
      // Store token in localStorage immediately
      localStorage.setItem('authToken', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
      return response.data; // Return the full response for the reducer
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// Thunk to fetch current user's profile after initial load or token refresh
// This is different from the fetchUserProfile in profileSlice.ts
// This one is for populating the AuthState's `user` property.
export const fetchAuthUser = createAsyncThunk(
  'auth/fetchAuthUser',
  async (_, { rejectWithValue, getState }) => {
    const state = getState() as RootState; // Access the entire Redux state
    const token = state.auth.token || localStorage.getItem('authToken');

    if (!token) {
      return rejectWithValue('No authentication token found.');
    }

    // console.log('Fetching authenticated user');

    try {
      // Ensure your api instance sends the Authorization header
      const response = await api.get<{ status: string; data: { user: AuthUser } }>('/users/me'); // Endpoint to get logged-in user's data
      return response.data.data.user;
    } catch (error) {
      // If fetching fails, clear token and mark as unauthenticated
      localStorage.removeItem('authToken');
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// export const logoutUser = createAsyncThunk(
//   'auth/logoutUser',
//   async () => {
//     localStorage.removeItem('authToken');
//     localStorage.removeItem('user');
//     // In a real app, you might also call a backend logout endpoint here
//   }
// );

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async (_, { rejectWithValue, dispatch }) => { // Dispatch needed to call local `logout` reducer
    try {
      // Make API call to backend logout endpoint
      const response = await api.get('/logout'); // Assuming GET /logout is your backend logout route
      // Dispatch the local logout reducer regardless of backend response, to clear frontend state
      dispatch(logout()); // Calls the reducer to clear Redux state and local storage
      return response.data; // Can return backend message, or simply confirmation
    } catch (error) {
      // Even if backend logout fails, we still want to clear frontend state
      dispatch(logout()); // Ensure frontend state is cleared
      return rejectWithValue(getErrorMessage(error));
    }
  }
);


const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Reducer for manual logout
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      localStorage.removeItem('authToken'); 
      
      localStorage.removeItem('user');
    },
    // Reducer to manually set authentication state if token is found on app load
    setAuthFromLocalStorage: (state) => {
      const token = localStorage.getItem('authToken');
      if (token) {
        state.token = token;
        state.isAuthenticated = true;
        // User data will be populated by fetchAuthUser
      } else {
        state.token = null;
        state.user = null;
        state.isAuthenticated = false;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Handle loginUser lifecycle
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action: PayloadAction<LoginApiResponse>) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.data.user; // Set user data from login response
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.token = null;
        state.user = null;
        state.isAuthenticated = false;
        state.error = action.payload as string;
        localStorage.removeItem('authToken'); 
        localStorage.removeItem('user'); 
      })
      // Handle fetchAuthUser lifecycle (for populating user data on app load/refresh)
      .addCase(fetchAuthUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAuthUser.fulfilled, (state, action: PayloadAction<AuthUser>) => {
        state.loading = false;
        state.user = action.payload; // Populate user data
        state.isAuthenticated = true; // Confirm authenticated
        state.error = null;
      })
      .addCase(fetchAuthUser.rejected, (state, action) => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.error = action.payload as string; // Error message
        state.token = null; // Clear token on fetch failure (e.g., expired token)
        localStorage.removeItem('authToken'); 
        localStorage.removeItem('user'); 
      });
  },
});

export const { logout, setAuthFromLocalStorage } = authSlice.actions;
export default authSlice.reducer;
