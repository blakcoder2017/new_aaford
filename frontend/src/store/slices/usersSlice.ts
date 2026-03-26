
// import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
// import { api } from '../../services/api';
// import { RootState } from '../store';

// interface User {
//   id: string;
//   name: string;
//   email: string;
//   role: string;
//   status: string;
//   createdAt: string;
// }

// interface UsersState {
//   users: User[];
//   loading: boolean;
//   error: string | null;
//   filter: UserFilters;
// }

// interface UserFilters {
//   searchTerm: string;
// }

// const initialState: UsersState = {
//   users: [],
//   loading: false,
//   error: null,
//   filter: {
//     searchTerm: ''
//   }
// };

// interface userArgs {
//   filters: Record<string, unknown>;
// }


// const getErrorMessage = (error: unknown): string => {
//   if (typeof error === 'object' && error !== null && 'response' in error) {
//     const err = error as { response?: { data?: { message?: string } } };
//     return err.response?.data?.message || (error as unknown as Error).message || 'An unknown network error occurred';
//   }
//   return error instanceof Error ? error.message : 'An unknown error occurred';
// };

// export const fetchUsers = createAsyncThunk(
//   'users/fetchUsers',
//   async ( { filters }: userArgs,
//     { rejectWithValue }) => {

//       try{
//          const nonEmptyFilters = Object.entries(filters).reduce<Record<string, string>>((acc, [key, value]) => {
//         if (value !== '' && value !== null && value !== undefined) {
//           acc[key] = String(value);
//         }
//         return acc;
//       }, {});

//       const USER_URL = '/users';

//       const params = new URLSearchParams(nonEmptyFilters).toString();
//       const requestUrl = `${USER_URL}${params ? `?${params}` : ''}`;

//       const response = await api.get(requestUrl)

//       }catch (error){
//         return rejectWithValue(getErrorMessage(error));
//       }
//     const response = await api.get('/users');
//     return response.data;
//   }
// );

// export const createUser = createAsyncThunk(
//   'users/createUser',
//   async (userData: Partial<User>) => {
//     const response = await api.post('/users', userData);
//     return response.data;
//   }
// );

// export const deleteUser = createAsyncThunk(
//   'users/deleteUser',
//   async (userId: string) => {
//     await api.delete(`/users/${userId}`);
//     return userId;
//   }
// );

// export const updateUser = createAsyncThunk(
//   'users/updateUser',
//   async ({ userId, userData }: { userId: string; userData: Partial<User> }) => {
//     const response = await api.put(`/users/${userId}`, userData);
//     return response.data;
//   }
// );

// const usersSlice = createSlice({
//   name: 'users',
//   initialState,
//   reducers: {},
//   extraReducers: (builder) => {
//     builder
//       .addCase(fetchUsers.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(fetchUsers.fulfilled, (state, action) => {
//         state.loading = false;
//         state.users = action.payload;
//       })
//       .addCase(fetchUsers.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.error.message || 'Failed to fetch users';
//       })
//       .addCase(deleteUser.fulfilled, (state, action) => {
//         state.users = state.users.filter(user => user.id !== action.payload);
//       });

//   },
// });

// export default usersSlice.reducer;
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'; // Import PayloadAction
import { api } from '../../services/api';
// import { RootState } from '../store'; // Not needed here unless you're accessing state within the slice itself

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string; // Assuming 'Active'/'Inactive' or similar
  createdAt: string; // Assuming this property name from your table headers
  // Add other properties if your User model has them (e.g., password, lastLogin)
}

interface UserApiResponse { // Define the expected shape of the API response
  status: string;
  results?: number; // Optional, might be present
  data: {
    users: User[]; // This is the array of users, matching your Postman/backend
  };
  // Add pagination fields here if your /users endpoint supports pagination
  // total?: number;
  // page?: number;
  // limit?: number;
  // totalPages?: number;
}

interface UsersState {
  users: User[];
  loading: boolean;
  error: string | null;
  filters: UserFilters; // Renamed 'filter' to 'filters' for consistency
}

interface UserFilters {
  searchTerm: string;
  // Add other filters if you implement them (e.g., role, status)
  // role?: string;
  // status?: string;
}

const initialState: UsersState = {
  users: [], // CORRECT: Initialized as an empty array
  loading: false,
  error: null,
  filters: { // Renamed 'filter' to 'filters'
    searchTerm: ''
  }
};

interface FetchUsersArgs { // Renamed from userArgs for clarity
  filters: Record<string, unknown>;
}


const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const err = error as { response?: { data?: { message?: string } } };
    return err.response?.data?.message || (error as unknown as Error).message || 'An unknown network error occurred';
  }
  return error instanceof Error ? error.message : 'An unknown error occurred';
};

export const fetchUsers = createAsyncThunk(
  'users/fetchUsers',
  async ( { filters }: FetchUsersArgs, // Use FetchUsersArgs
    { rejectWithValue }) => {

      try{
        const nonEmptyFilters = Object.entries(filters).reduce<Record<string, string>>((acc, [key, value]) => {
          if (value !== '' && value !== null && value !== undefined) {
            acc[key] = String(value);
          }
          return acc;
        }, {});

        const USER_URL = '/users'; // Your base URL for users

        const params = new URLSearchParams(nonEmptyFilters).toString();
        const requestUrl = `${USER_URL}${params ? `?${params}` : ''}`;


        const response = await api.get(requestUrl); // <--- CORRECT: Use this response
        //console.log("Users API Response data:", response.data); // Debugging: Check response data structure

        return response.data as UserApiResponse; // <--- CORRECT: Return the full API response
      }catch (error){
        return rejectWithValue(getErrorMessage(error));
      }
    // REMOVED THE REDUNDANT UNFILTERED CALL HERE
  }
);

export const createUser = createAsyncThunk(
  'users/createUser',
  async (userData: Partial<User>, { rejectWithValue }) => {
    try {
      const response = await api.post('/signup', userData);
      return response.data; // Assuming backend returns the created user object
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const deleteUser = createAsyncThunk(
  'users/deleteUser',
  async (userId: string, { rejectWithValue }) => {
    try {
      await api.delete(`/users/${userId}`);
      return userId; // Return the ID to filter out in the reducer
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const updateUser = createAsyncThunk(
  'users/updateUser',
  async ({ userId, userData }: { userId: string; userData: Partial<User> }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/users/${userId}`, userData);
      console.log(userData)
      return response.data; // Assuming backend returns the updated user object
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      // *** CRITICAL FIX HERE ***
      .addCase(fetchUsers.fulfilled, (state, action: PayloadAction<UserApiResponse>) => {
        state.loading = false;
        state.error = null; // Clear error on success
        // Assuming your API response is like { status: 'success', data: { users: [...] } }
        state.users = action.payload.data.users; // <--- Access the correct 'users' array from payload
      })
      // *** END CRITICAL FIX ***
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || action.error.message || 'Failed to fetch users';
        state.users = []; // Reset to empty array on error
      })
      .addCase(createUser.fulfilled, (state, action: PayloadAction<User>) => { // Assuming payload is the new User object
        state.users.push(action.payload); // Add new user to the list
      })
      .addCase(createUser.rejected, (state, action) => {
        state.error = (action.payload as string) || 'Failed to create user';
      })
      .addCase(deleteUser.fulfilled, (state, action: PayloadAction<string>) => { // Payload is the deleted userId
        state.users = state.users.filter(user => user.id !== action.payload);
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.error = (action.payload as string) || 'Failed to delete user';
      })
      .addCase(updateUser.fulfilled, (state, action: PayloadAction<User>) => { // Payload is the updated User object
        const index = state.users.findIndex(user => user.id === action.payload.id);
        if (index !== -1) {
          state.users[index] = action.payload; // Replace updated user
        }
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.error = (action.payload as string) || 'Failed to update user';
      });
  },
});

export default usersSlice.reducer;