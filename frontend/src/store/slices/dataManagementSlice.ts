import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../services/api'; // Axios instance
import { getContextualErrorMessage } from '../../utils/errorHelpers';

interface BackupFile {
  fileName: string;
  url: string;
  fileSize: string;
  fileSizeBytes: number;
  createdAt: string | null;
  modifiedAt: string | null;
  isValid: boolean;
  error?: string;
}

interface BackupListResponse {
  backupFiles: BackupFile[];
  backupDirectory: string;
  totalSize: string;
  totalSizeBytes: number;
  validBackups: number;
  lastUpdated: string;
}

interface BackupResponse {
  backupFileName: string;
  backupUrl: string;
  fileSize: string;
  createdAt: string;
  databaseName: string;
}

interface RestoreResponse {
  backupFileName: string;
  restoredAt: string;
  databaseName: string;
  fileSize: string;
  warnings: string | null;
}

interface DataManagementState {
  uploadStatus: 'idle' | 'uploading' | 'success' | 'error';
  uploadProgress: number;
  backupStatus: 'idle' | 'backing-up' | 'success' | 'error';
  restoreStatus: 'idle' | 'restoring' | 'success' | 'error';
  backupListStatus: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
  backupData: BackupResponse | null;
  restoreData: RestoreResponse | null;
  backupList: BackupListResponse | null;
  successMessage: string | null;
}

const initialState: DataManagementState = {
  uploadStatus: 'idle',
  uploadProgress: 0,
  backupStatus: 'idle',
  restoreStatus: 'idle',
  backupListStatus: 'idle',
  error: null,
  backupData: null,
  restoreData: null,
  backupList: null,
  successMessage: null,
};

// UPLOAD EXCEL FILE
export const uploadExcelFile = createAsyncThunk<
  void,
  File,
  { rejectValue: string }
>('dataManagement/uploadExcelFile', async (file, { dispatch, rejectWithValue }) => {
  try {
    const formData = new FormData();
    formData.append('excelFile', file);

    await api.post('/etl/upload-data', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        const percent = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1));
        dispatch(setUploadProgress(percent));
      },
    });
  } catch (error: unknown) {
    return rejectWithValue(getContextualErrorMessage(error, 'upload'));
  }
});

// BACKUP
export const createBackup = createAsyncThunk<
  BackupResponse,
  void,
  { rejectValue: string }
>('dataManagement/createBackup', async (_, { rejectWithValue }) => {
  try {
    const response = await api.post('/database/backup');
    return response.data.data;
  } catch (error: unknown) {
    return rejectWithValue(getContextualErrorMessage(error, 'backup'));
  }
});

// RESTORE
export const restoreBackup = createAsyncThunk<
  RestoreResponse,
  string,
  { rejectValue: string }
>('dataManagement/restoreBackup', async (backupFileName, { rejectWithValue }) => {
  try {
    const response = await api.post('/database/restore', { backupFileName });
    return response.data.data;
  } catch (error: unknown) {
    return rejectWithValue(getContextualErrorMessage(error, 'restore'));
  }
});

// LIST BACKUPS
export const listBackups = createAsyncThunk<
  BackupListResponse,
  void,
  { rejectValue: string }
>('dataManagement/listBackups', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/database/list');
    return response.data.data;
  } catch (error: unknown) {
    return rejectWithValue(getContextualErrorMessage(error, 'backup'));
  }
});

const dataManagementSlice = createSlice({
  name: 'dataManagement',
  initialState,
  reducers: {
    resetUploadStatus: (state) => {
      state.uploadStatus = 'idle';
      state.uploadProgress = 0;
      state.error = null;
      state.successMessage = null;
    },
    resetBackupStatus: (state) => {
      state.backupStatus = 'idle';
      state.error = null;
      state.successMessage = null;
      state.backupData = null;
    },
    resetRestoreStatus: (state) => {
      state.restoreStatus = 'idle';
      state.error = null;
      state.successMessage = null;
      state.restoreData = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearSuccessMessage: (state) => {
      state.successMessage = null;
    },
    setUploadProgress: (state, action: PayloadAction<number>) => {
      state.uploadProgress = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Upload Excel File
      .addCase(uploadExcelFile.pending, (state) => {
        state.uploadStatus = 'uploading';
        state.uploadProgress = 0;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(uploadExcelFile.fulfilled, (state) => {
        state.uploadStatus = 'success';
        state.successMessage = 'Data uploaded successfully!';
      })
      .addCase(uploadExcelFile.rejected, (state, action) => {
        state.uploadStatus = 'error';
        state.error = action.payload || 'Upload failed';
      })
      // Create Backup
      .addCase(createBackup.pending, (state) => {
        state.backupStatus = 'backing-up';
        state.error = null;
        state.successMessage = null;
      })
      .addCase(createBackup.fulfilled, (state, action) => {
        state.backupStatus = 'success';
        state.backupData = action.payload;
        state.successMessage = `Backup created successfully! File: ${action.payload.backupFileName}`;
      })
      .addCase(createBackup.rejected, (state, action) => {
        state.backupStatus = 'error';
        state.error = action.payload || 'Backup failed';
      })
      // Restore Backup
      .addCase(restoreBackup.pending, (state) => {
        state.restoreStatus = 'restoring';
        state.error = null;
        state.successMessage = null;
      })
      .addCase(restoreBackup.fulfilled, (state, action) => {
        state.restoreStatus = 'success';
        state.restoreData = action.payload;
        state.successMessage = `Database restored successfully from ${action.payload.backupFileName}`;
      })
      .addCase(restoreBackup.rejected, (state, action) => {
        state.restoreStatus = 'error';
        state.error = action.payload || 'Restore failed';
      })
      // List Backups
      .addCase(listBackups.pending, (state) => {
        state.backupListStatus = 'loading';
        state.error = null;
      })
      .addCase(listBackups.fulfilled, (state, action) => {
        state.backupListStatus = 'success';
        state.backupList = action.payload;
      })
      .addCase(listBackups.rejected, (state, action) => {
        state.backupListStatus = 'error';
        state.error = action.payload || 'Failed to load backup list';
      });
  },
});

export const { 
  resetUploadStatus, 
  resetBackupStatus, 
  resetRestoreStatus, 
  clearError, 
  clearSuccessMessage, 
  setUploadProgress 
} = dataManagementSlice.actions;

export default dataManagementSlice.reducer;
