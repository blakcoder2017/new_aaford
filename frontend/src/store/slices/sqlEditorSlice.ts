import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../services/api';

// Types
export interface DatabaseTable {
  displayName: string;
  columns: {
    name: string;
    type: string;
    nullable: boolean;
    key: string;
    default: any;
    extra: string;
  }[];
}

export interface DatabaseSchema {
  [tableName: string]: DatabaseTable;
}

export interface QueryResult {
  results: any[];
  columns: string[];
  summary: {
    rowCount: number;
    columnCount: number;
    executionTime: string;
  };
  query: string;
}

export interface QueryExecutionPlan {
  executionPlan: any[];
  query: string;
}

interface SqlEditorState {
  schema: DatabaseSchema;
  allowedTables: string[];
  sampleQueries: string[];
  queryResult: QueryResult | null;
  executionPlan: QueryExecutionPlan | null;
  loading: boolean;
  error: string | null;
  schemaLoading: boolean;
  schemaError: string | null;
}

const initialState: SqlEditorState = {
  schema: {},
  allowedTables: [],
  sampleQueries: [],
  queryResult: null,
  executionPlan: null,
  loading: false,
  error: null,
  schemaLoading: false,
  schemaError: null,
};

// Async thunks
export const fetchDatabaseSchema = createAsyncThunk(
  'sqlEditor/fetchDatabaseSchema',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/sql-editor/schema');
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch database schema');
    }
  }
);

export const executeSQLQuery = createAsyncThunk(
  'sqlEditor/executeSQLQuery',
  async ({ query, limit = 1000 }: { query: string; limit?: number }, { rejectWithValue }) => {
    try {
      const response = await api.post('/sql-editor/execute', { query, limit });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to execute SQL query');
    }
  }
);

export const getQueryExecutionPlan = createAsyncThunk(
  'sqlEditor/getQueryExecutionPlan',
  async (query: string, { rejectWithValue }) => {
    try {
      const response = await api.post('/sql-editor/explain', { query });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get query execution plan');
    }
  }
);

export const exportQueryResults = createAsyncThunk(
  'sqlEditor/exportQueryResults',
  async ({ query, format = 'csv' }: { query: string; format?: string }, { rejectWithValue }) => {
    try {
      const response = await api.post('/sql-editor/export', { query, format }, {
        responseType: 'blob'
      });
      
      // Create blob URL and trigger download
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `query_results.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      return 'Export completed successfully';
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to export query results');
    }
  }
);

const sqlEditorSlice = createSlice({
  name: 'sqlEditor',
  initialState,
  reducers: {
    clearQueryResult: (state) => {
      state.queryResult = null;
      state.error = null;
      state.loading = false;
    },
    clearExecutionPlan: (state) => {
      state.executionPlan = null;
    },
    resetSqlEditor: (state) => {
      state.queryResult = null;
      state.executionPlan = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    // Fetch Database Schema
    builder
      .addCase(fetchDatabaseSchema.pending, (state) => {
        state.schemaLoading = true;
        state.schemaError = null;
      })
      .addCase(fetchDatabaseSchema.fulfilled, (state, action) => {
        state.schemaLoading = false;
        state.schema = action.payload.schema;
        state.allowedTables = action.payload.allowedTables;
        state.sampleQueries = action.payload.sampleQueries;
      })
      .addCase(fetchDatabaseSchema.rejected, (state, action) => {
        state.schemaLoading = false;
        state.schemaError = action.payload as string;
      });

            // Execute SQL Query
        builder
          .addCase(executeSQLQuery.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(executeSQLQuery.fulfilled, (state, action) => {
            state.loading = false;
            state.queryResult = action.payload;
          })
          .addCase(executeSQLQuery.rejected, (state, action) => {
            state.loading = false;
            // Try to parse enhanced error format, fallback to simple string
            const errorPayload = action.payload as string;
            try {
              const parsedError = JSON.parse(errorPayload);
              if (parsedError.message && parsedError.type) {
                state.error = errorPayload; // Store the full JSON for enhanced display
              } else {
                state.error = errorPayload;
              }
            } catch {
              state.error = errorPayload;
            }
          });

    // Get Query Execution Plan
    builder
      .addCase(getQueryExecutionPlan.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getQueryExecutionPlan.fulfilled, (state, action) => {
        state.loading = false;
        state.executionPlan = action.payload;
      })
      .addCase(getQueryExecutionPlan.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Export Query Results
    builder
      .addCase(exportQueryResults.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(exportQueryResults.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(exportQueryResults.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearQueryResult, clearExecutionPlan, resetSqlEditor } = sqlEditorSlice.actions;
export default sqlEditorSlice.reducer; 