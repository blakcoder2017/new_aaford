

import React from 'react';
import { Provider, useSelector } from 'react-redux';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
// Temporarily disabled to fix React hooks error
// import { Toaster } from "@/components/ui/toaster";
// import { Toaster as Sonner } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PersistGate } from 'redux-persist/integration/react';

import { store, persistor, RootState } from './store/store';

import AppInitializer from './AppInitializer';
import DashboardLayout from './components/Layout/DashboardLayout';
import Dashboard from './pages/Dashboard';
import BeneficiariesData from './pages/BeneficiariesData';
import PrintQRCards from './pages/PrintQRCards';
import TrainingReportsDashboard from './pages/TrainingReportsDashboard';
import PrintReports from './pages/PrintReports';
import ExportReports from './pages/ExportReports';
import Households from './pages/Households';
import CommunityInstitutions from './pages/CommunityInstitutions';
import UserManagement from './pages/UserManagement';
import DataManagement from './pages/DataManagement';
import UserProfile from './pages/UserProfile';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import NotFound from './pages/NotFound';
import TrainingParticipantsPage from './pages/TrainingParticipantsPage';
import TrainingComparison from './pages/TrainingComparison';
import QRCardsFinalPrint from './pages/QRCardsFinalPrint';
import OtherBeneficiaries from './pages/OtherBeneficiaries';
import CustomReports from './pages/CustomReports';
import SqlEditorPage from './pages/SqlEditor';
import AdvancedReports from './pages/AdvancedReports';
import FamPage from './pages/Fam';
import Distribution from './pages/Distribution';

const queryClient = new QueryClient();

// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const authLoading = useSelector((state: RootState) => state.auth.loading);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-gray-500">Authenticating...</p>
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

// Public Route Component
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const authLoading = useSelector((state: RootState) => state.auth.loading);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-gray-500">Checking authentication...</p>
      </div>
    );
  }

  return !isAuthenticated ? <>{children}</> : <Navigate to="/" replace />;
};

const App = () => (
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <QueryClientProvider client={queryClient}>
        {/* Temporarily disabled to fix React hooks error */}
        {/* <Toaster /> */}
        {/* <Sonner /> */}
        <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={
                <PublicRoute><Login /></PublicRoute>
              } />
              <Route path="/forgot-password" element={
                <PublicRoute><ForgotPassword /></PublicRoute>
              } />
              <Route path="/change-password" element={
                <ProtectedRoute><div>Change Password Page Placeholder</div></ProtectedRoute>
              } />

              {/* Protected Routes */}
              <Route path="/" element={
                <ProtectedRoute><DashboardLayout /></ProtectedRoute>
              }>
                <Route index element={<Dashboard />} />
                <Route path="profile" element={<UserProfile />} />

                {/* Beneficiaries */}
                <Route path="beneficiaries/data" element={<BeneficiariesData />} />
                <Route path="beneficiaries/qr-cards" element={<PrintQRCards />} />
                <Route path="beneficiaries/print-qrcards" element={<QRCardsFinalPrint />} />

                {/* Training Reports */}
                <Route path="training-reports/dashboard" element={<TrainingReportsDashboard />} />
                <Route path="training-reports/print" element={<PrintReports />} />
                <Route path="training-reports/participants/:id" element={<TrainingParticipantsPage />} />
                <Route path="training-reports/comparison" element={<TrainingComparison />} />
               <Route path='custom-reports' element={<CustomReports />} />


                {/* Other Modules */}

                <Route path='custom-reports' element={<CustomReports />} />
                <Route path='sql-editor' element={<SqlEditorPage />} />
                <Route path='advanced-reports' element={<AdvancedReports />} />
                <Route path="households" element={<Households />} />
                <Route path="distribution" element={<Distribution />} />
                <Route path="community-institutions" element={<CommunityInstitutions />} />
                <Route path="other-beneficiaries" element={<OtherBeneficiaries />} />
                <Route path='custom-reports' element={<CustomReports />} />
                <Route path='fam' element={<FamPage />} />
                <Route path="users" element={<UserManagement />} />

                {/* Data Management */}
                <Route path="data-management" element={<DataManagement />} />
                <Route path="data-management/upload" element={<DataManagement />} />
                <Route path="data-management/backup" element={<DataManagement />} />
                <Route path="data-management/restore" element={<DataManagement />} />
              </Route>

              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
      </QueryClientProvider>
    </PersistGate>
  </Provider>
);

export default App;
