import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
    return (_jsxs(Routes, { children: [_jsx(Route, { path: "/auth/callback", element: _jsx(AuthCallback, {}) }), _jsx(Route, { path: "/auth/logout-callback", element: _jsx(LogoutCallback, {}) }), _jsxs(Route, { path: "/", element: _jsx(ProtectedRoute, { children: _jsx(AppShell, {}) }), children: [_jsx(Route, { index: true, element: _jsx(DashboardPage, {}) }), _jsx(Route, { path: "checklists", element: _jsx(ChecklistsPage, {}) }), _jsx(Route, { path: "checklists/:id", element: _jsx(ChecklistDetailPage, {}) }), _jsx(Route, { path: "incidents", element: _jsx(IncidentsPage, {}) }), _jsx(Route, { path: "messages", element: _jsx(MessagesPage, {}) })] }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/", replace: true }) })] }));
}
