import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { NavLink } from "react-router-dom";
import Button from "../ui/Button";
import { oidcSignOutRedirect } from "../../services/oidc";
const base = "relative block rounded-xl px-4 py-2 text-sm font-medium transition";
const idle = "text-slate-700 hover:bg-slate-100 hover:text-slate-900";
const active = "bg-slate-900 text-white shadow-sm";
function Item({ to, label }) {
    return (_jsx(NavLink, { to: to, end: to === "/", className: ({ isActive }) => `${base} ${isActive ? active : idle}`, children: label }));
}
export default function Sidebar() {
    return (_jsx("aside", { className: "h-full bg-white relative z-30", style: { boxShadow: "6px 0 18px rgba(2, 6, 23, 0.18)" }, children: _jsxs("div", { className: "p-4 md:p-6 flex flex-col h-full", children: [_jsxs("div", { className: "mb-6", children: [_jsx("div", { className: "text-sm font-semibold text-slate-900", children: "LaunchOps" }), _jsx("div", { className: "text-xs text-slate-600 mt-1", children: "Go-live checklists, incidents, and team coordination." })] }), _jsxs("nav", { className: "space-y-1", children: [_jsx(Item, { to: "/", label: "Dashboard" }), _jsx(Item, { to: "/checklists", label: "Go-live Checklists" }), _jsx(Item, { to: "/incidents", label: "Incident Center" }), _jsx(Item, { to: "/messages", label: "Team Messages" })] }), _jsxs("div", { className: "mt-auto pt-4 border-t border-slate-200", children: [_jsx(Button, { variant: "ghost", className: "w-full justify-start h-11 whitespace-nowrap", onClick: () => oidcSignOutRedirect(), children: "Log out" }), _jsx("div", { className: "mt-4 text-xs text-slate-500", children: "On-site ready \u2022 typed state \u2022 RTK Query" })] })] }) }));
}
