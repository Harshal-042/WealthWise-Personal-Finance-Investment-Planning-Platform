import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppLayout } from './layouts/AppLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { AccountSettingsPage } from './pages/AccountSettingsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdvisorDemoPage } from './pages/AdvisorDemoPage';
import { AdminClaimPage, LoginPage, RegisterPage } from './pages/AuthPages';
import { CalculatorsPage } from './pages/CalculatorsPage';
import { ComparisonPage } from './pages/ComparisonPage';
import { DashboardPage } from './pages/DashboardPage';
import { FinancialHealthPage } from './pages/FinancialHealthPage';
import { FinancialProfilePage } from './pages/FinancialProfilePage';
import { GoalsPage } from './pages/GoalsPage';
import { LandingPage } from './pages/LandingPage';
import { ArticleDetailPage, LearningPage } from './pages/LearningPage';
import { LegalPage } from './pages/LegalPage';
import { RecommendationsPage } from './pages/RecommendationsPage';

function RequireAuth({ children }: { children: React.ReactElement }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function RequireAdmin({ children }: { children: React.ReactElement }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (user?.role !== 'admin') {
    return <Navigate to="/app/dashboard" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/admin-setup" element={<AdminClaimPage />} />
            <Route path="/calculators" element={<CalculatorsPage />} />
            <Route path="/learn" element={<LearningPage />} />
            <Route path="/learn/:slug" element={<ArticleDetailPage />} />
            <Route path="/legal" element={<LegalPage />} />
          </Route>

          {/* Authenticated User Workspace */}
          <Route
            path="/app"
            element={
              <RequireAuth>
                <AppLayout />
              </RequireAuth>
            }
          >
            <Route index element={<Navigate to="/app/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="profile" element={<FinancialProfilePage />} />
            <Route path="recommendations" element={<RecommendationsPage />} />
            <Route path="health" element={<FinancialHealthPage />} />
            <Route path="comparison" element={<ComparisonPage />} />
            <Route path="goals" element={<GoalsPage />} />
            <Route path="calculators" element={<CalculatorsPage embedded />} />
            <Route path="learn" element={<LearningPage embedded basePath="/app/learn" />} />
            <Route
              path="learn/:slug"
              element={<ArticleDetailPage embedded backPath="/app/learn" />}
            />
            <Route path="advisors" element={<AdvisorDemoPage />} />
            <Route path="settings" element={<AccountSettingsPage />} />
          </Route>

          {/* Protected Admin Console */}
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AppLayout />
              </RequireAdmin>
            }
          >
            <Route index element={<AdminDashboardPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
