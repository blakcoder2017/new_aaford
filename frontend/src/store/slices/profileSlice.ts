import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api } from '@/services/api';
import { logoutUser } from '../../store/slices/authSlice';

interface UserProfileData {
  id: string;
  name: string; // Corresponds to 'username' in frontend initially
  email: string;
  role: string;
  status: string; // e.g., 'Active', 'Deactivated', 'Godmode'
  createdAt: string; // ISO date string
  // Add any other user fields returned by your backend /me endpoint
}

// Interface for the overall profile slice state
interface ProfileState {
  user: UserProfileData | null; // Null if no user data fetched yet
  loading: boolean;
  error: string | null;
  status: 'idle' | 'pending' | 'succeeded' | 'failed'; // For overall request status
}

// Interface for the API response structure
interface ProfileApiResponse {
  status: string;
  data: {
    user: UserProfileData;
  };
}

// --- 2. Initial State ---
const initialState: ProfileState = {
  user: null,
  loading: false,
  error: null,
  status: 'idle',
};

// --- Helper for consistent error handling ---
const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const err = error as { response?: { data?: { message?: string } } };
    return err.response?.data?.message || (error as unknown as Error).message || 'An unknown network error occurred';
  }
  return error instanceof Error ? error.message : 'An unknown error occurred';
};

// --- 3. Async Thunks ---

// Thunk to fetch the currently authenticated user's profile
export const fetchUserProfile = createAsyncThunk(
  'profile/fetchUserProfile',
  async (userId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/users/${userId}`); // Endpoint for logged-in user's profile
      return response.data.data.user; // Return the user object
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

interface UpdateUserProfileArgs {
    name?: string;
    email?: string;
    userId: string;
}
export const updateUserProfile = createAsyncThunk(
  'profile/updateUserProfile',
  async ({ name, email, userId }: UpdateUserProfileArgs, { rejectWithValue }) => {
    try {
      // Ensure only editable fields are sent (name, email in this case)
      console.log(name, email)
      const dataToSend: Partial<UserProfileData> = {
        name: name,
        email: email
        // Role and status are typically not updated by the user themselves
      };
      const response = await api.patch(`/users/${userId}`, dataToSend); // Endpoint to update logged-in user's profile
      return response.data.data.user; // Return the updated user object
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

interface UpdateMyPasswordPayload {
  currentPassword: string;
  newPassword: string;
  userId: string;
}
export const updateMyPassword = createAsyncThunk<
  string, // return type
  UpdateMyPasswordPayload, // payload type
  { rejectValue: string }  // thunkAPI configuration
>(
  'profile/updateMyPassword',
  async ({ currentPassword, newPassword, userId }, thunkAPI) => {
    const { dispatch, rejectWithValue } = thunkAPI;
    
    try {
      const response = await api.patch(`/users/password/${userId}`, {
        currentPassword,
        newPassword,
      });

      // Logout the user after successful password change
      dispatch(logoutUser());

      return response.data.message as string;

    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);
// --- 4. Create Slice ---
const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    // Optional: A reducer to clear profile data on logout
    clearUserProfile(state) {
      state.user = null;
      state.loading = false;
      state.error = null;
      state.status = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      // Handle fetchUserProfile lifecycle
      .addCase(fetchUserProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.status = 'pending';
      })
      .addCase(fetchUserProfile.fulfilled, (state, action: PayloadAction<UserProfileData>) => {
        state.loading = false;
        state.user = action.payload;
        state.error = null;
        state.status = 'succeeded';
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.user = null; // Clear user data on error
        state.error = action.payload as string; // Payload contains error message
        state.status = 'failed';
      })
      // Handle updateUserProfile lifecycle
      .addCase(updateUserProfile.pending, (state) => {
        state.loading = true; // Show loading while updating
        state.error = null;
        state.status = 'pending';
      })
      .addCase(updateUserProfile.fulfilled, (state, action: PayloadAction<UserProfileData>) => {
        state.loading = false;
        state.user = action.payload; // Update user data with the response from the backend
        state.error = null;
        state.status = 'succeeded';
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string; // Payload contains error message
        state.status = 'failed';
        // Do not clear user data on update failure, keep old data
      })
      .addCase(updateMyPassword.pending, (state) => {
        state.loading = true; // Show loading while updating password
        state.error = null;
        state.status = 'pending';
      })
      .addCase(updateMyPassword.fulfilled, (state) => { // No user data payload needed, just success confirmation
        state.loading = false;
        state.error = null;
        state.status = 'succeeded';
        // No change to state.user needed as password change doesn't alter visible profile data
      })
      .addCase(updateMyPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.status = 'failed';
      });
  },
});

export const { clearUserProfile } = profileSlice.actions;
export default profileSlice.reducer;