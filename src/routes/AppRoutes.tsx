import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import AuthCallback from "./AuthCallback";
import LogoutCallback from "./LogoutCallback";
import AppShell from "../components/layout/AppShell";
import DashboardPage from "../features/dashboard/DashboardPage";
import ChecklistsPage from "../features/checklists/ChecklistsPage";
import ChecklistDetailPage from "../features/checklists/ChecklistDetailPage";
import IncidentsPage from "../features/incidents/IncidentsPage";
import MessagesPage from "../features/team/MessagesPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/auth/logout-callback" element={<LogoutCallback />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="checklists" element={<ChecklistsPage />} />
        <Route path="checklists/:id" element={<ChecklistDetailPage />} />
        <Route path="incidents" element={<IncidentsPage />} />
        <Route path="messages" element={<MessagesPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
