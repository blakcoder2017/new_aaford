

import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { thunk } from 'redux-thunk';

import beneficiariesReducer from './slices/beneficiariesSlice';
import householdsReducer from './slices/householdsSlice';
import communityInstitutionsReducer from './slices/communityInstitutionsSlice';
import usersReducer from './slices/usersSlice';
import authSlice from './slices/authSlice';
import dashboardReducer from './slices/dashboardSlice';
import trainingReportDashboardReducer from './slices/TrainingReportDashboardSlice';
import reportReducer from './slices/printReportSlice';
import dataManagementReducer from './slices/dataManagementSlice';
import locations from './slices/locationSlice';
import OtherBeneficiariesReducer from './slices/otherBeneficirieasSlice';
import profileReducer from './slices/profileSlice';
import customReportsReducer from './slices/customReportSlice';
import distributionReducer from './slices/distributionSlice';
import sqlEditorReducer from './slices/sqlEditorSlice';
import advancedReportsReducer from './slices/advancedReportsSlice';
import aiInsightsReducer from './slices/aiInsightsSlice';

// Combine all reducers
const rootReducer = combineReducers({
  beneficiaries: beneficiariesReducer,
  households: householdsReducer,
  communityInstitutions: communityInstitutionsReducer,
  users: usersReducer,
  auth: authSlice,
  dashboard: dashboardReducer,
  trainingReportDashboard: trainingReportDashboardReducer,
  reportsDashboard: reportReducer,
  dataManagement: dataManagementReducer,
  locations: locations,
  otherBeneficiaries: OtherBeneficiariesReducer,
  profile: profileReducer,
  customReports: customReportsReducer,
  distribution: distributionReducer,
  sqlEditor: sqlEditorReducer,
  advancedReports: advancedReportsReducer,
  aiInsights: aiInsightsReducer
});

// Create persist config
const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth', 'locations'], // persist only auth and locations
};

// Create a persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Create the store
export const store = configureStore({
  reducer: persistedReducer,
 middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);

// Types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
