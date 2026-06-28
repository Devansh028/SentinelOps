import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Provider, useDispatch, useSelector } from "react-redux";
import { store } from "./redux/store";
import { checkAuth } from "./redux/slices/authSlice";

import PublicLayout from "./components/layout/PublicLayout";
import ProtectedLayout from "./components/layout/ProtectedLayout";

import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import DashboardPage from "./pages/dashboard/DashboardPage";
import LoadingState from "./components/ui/LoadingState";

import IncidentsPage from "./pages/incidents/IncidentsPage";
import CreateIncidentPage from "./pages/incidents/CreateIncidentPage";
import IncidentDetailsPage from "./pages/incidents/IncidentDetailsPage";

import ProtectedRoute from "./components/common/ProtectedRoute";

import AlertsPage from "./pages/alerts/AlertsPage";
import EscalationsPage from "./pages/escalations/EscalationsPage";
import OnCallPage from "./pages/oncall/OnCallPage";
import RunbooksPage from "./pages/runbooks/RunbooksPage";
import ServicesPage from "./pages/services/ServicesPage";
import IntegrationsPage from "./pages/integrations/IntegrationsPage";
import DashboardsPage from "./pages/dashboards/DashboardsPage";
import ReportsPage from "./pages/reports/ReportsPage";
import MetricsPage from "./pages/metrics/MetricsPage";
import SLOsPage from "./pages/slos/SLOsPage";
import TeamsPage from "./pages/teams/TeamsPage";
import SettingsPage from "./pages/settings/SettingsPage";
import AuditLogsPage from "./pages/audit-logs/AuditLogsPage";
import AnalyticsPage from "./pages/analytics/AnalyticsPage";
import PostmortemsPage from "./pages/postmortems/PostmortemsPage";
import StatusPage from "./pages/status/StatusPage";
import DocsPage from "./pages/docs/DocsPage";
import NotificationsPage from "./pages/notifications/NotificationsPage";
import ComingSoonPage from "./pages/coming-soon/ComingSoonPage";
import CommandMenu from "./components/common/CommandMenu";

function AppContent() {
  const dispatch = useDispatch();
  const loading = useSelector((state) => state.auth.loading);

  useEffect(() => {
    if (localStorage.getItem("token")) {
      dispatch(checkAuth());
    }
  }, [dispatch]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center grid-bg relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
        <LoadingState message="Restoring secure SentinelOps session..." />
      </div>
    );
  }

  return (
    <>
      <CommandMenu />
      <Routes>
      {/* Public Authentication routes */}
      <Route element={<PublicLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {/* Protected Main app routes */}
      <Route element={<ProtectedRoute><ProtectedLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/incidents" element={<IncidentsPage />} />
        <Route path="/incidents/create" element={<CreateIncidentPage />} />
        <Route path="/incidents/:id" element={<IncidentDetailsPage />} />
        <Route path="/alerts" element={<AlertsPage />} />
        <Route path="/escalations" element={<EscalationsPage />} />
        <Route path="/oncall" element={<OnCallPage />} />
        <Route path="/runbooks" element={<RunbooksPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/integrations" element={<IntegrationsPage />} />
        <Route path="/dashboards" element={<DashboardsPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/metrics" element={<MetricsPage />} />
        <Route path="/slos" element={<SLOsPage />} />
        <Route path="/teams" element={<TeamsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/audit-logs" element={<AuditLogsPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/postmortems" element={<PostmortemsPage />} />
        <Route path="/status" element={<StatusPage />} />
        <Route path="/docs" element={<DocsPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/coming-soon" element={<ComingSoonPage />} />
      </Route>

      {/* Fallbacks */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
    </>
  );
}

import { ToastProvider } from "./components/common/ToastProvider";

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </BrowserRouter>
    </Provider>
  );
}

export default App;