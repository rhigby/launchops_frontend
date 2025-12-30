import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import MiniBarChart from "../../components/ui/MiniBarChart";
import { useGetChecklistsQuery } from "../checklists/checklistsApi";
import { useGetIncidentsQuery } from "../incidents/incidentsApi";
import { useGetOnlineUsersQuery } from "../messages/messagesApi";
function pct(done, total) {
    if (!total)
        return 0;
    return Math.round((done / total) * 100);
}
const isClosed = (status) => status === "resolved";
const isOpen = (status) => !isClosed(status);
export default function DashboardPage() {
    const { data: checklists } = useGetChecklistsQuery();
    const { data: incidents } = useGetIncidentsQuery();
    const { data: onlineUsers } = useGetOnlineUsersQuery(undefined, { pollingInterval: 30000 });
    const allIncidents = incidents || [];
    const open = allIncidents.filter((i) => isOpen(i.status)).length;
    const closed = allIncidents.filter((i) => isClosed(i.status)).length;
    const totalSteps = (checklists || []).reduce((sum, c) => sum + c.steps.length, 0);
    const doneSteps = (checklists || []).reduce((sum, c) => sum + c.steps.filter((s) => s.done).length, 0);
    const completion = pct(doneSteps, totalSteps);
    const sevCounts = [1, 2, 3, 4].map((s) => ({
        label: `Sev ${s}`,
        value: allIncidents.filter((i) => Number(i.severity) === s && isOpen(i.status)).length,
    }));
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx("div", { className: "text-2xl md:text-3xl font-bold tracking-tight text-slate-900", children: "Dashboard" }), _jsx("div", { className: "text-sm text-slate-600 mt-1", children: "A quick pulse on readiness, open risk, and where to focus next." })] }), _jsxs("div", { className: "grid gap-4 md:grid-cols-3", children: [_jsxs(Card, { title: "Checklist Completion", subtitle: "Across all checklists", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "text-3xl font-semibold text-slate-900", children: [completion, "%"] }), _jsxs(Badge, { tone: completion >= 85 ? "success" : completion >= 60 ? "warning" : "danger", children: [doneSteps, "/", totalSteps, " done"] })] }), _jsx("div", { className: "mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden", children: _jsx("div", { className: "h-2 rounded-full bg-slate-900 transition-all duration-500", style: { width: `${completion}%` } }) }), _jsx("div", { className: "mt-2 text-xs text-slate-600", children: "Aim for 85%+ before on-site validation." })] }), _jsxs(Card, { title: "Incident Risk", subtitle: "Current open vs closed", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsxs(Badge, { tone: open === 0 ? "success" : "danger", children: ["Open: ", open] }), _jsxs(Badge, { tone: "neutral", children: ["Closed: ", closed] })] }), _jsx("div", { className: "mt-4", children: _jsx(MiniBarChart, { items: [{ label: "Open", value: open }, { label: "Closed", value: closed }] }) })] }), _jsxs(Card, { title: "Open Severity", subtitle: "Only non-resolved incidents", children: [_jsx(MiniBarChart, { items: sevCounts, max: Math.max(1, ...sevCounts.map((s) => s.value)) }), _jsx("div", { className: "mt-2 text-xs text-slate-600", children: "Triage Sev 1/2 first; keep a crisp timeline." })] })] }), _jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [_jsxs(Card, { title: "Users Online", subtitle: "Active in the last ~90 seconds", children: [onlineUsers?.length ? (_jsx("div", { className: "flex flex-wrap gap-2", children: onlineUsers.map((u) => (_jsx(Badge, { tone: "info", children: u.displayName || u.email || u.userSub }, u.userSub))) })) : (_jsx("div", { className: "text-sm text-slate-600", children: "No active users right now." })), _jsx("div", { className: "mt-2 text-xs text-slate-600", children: "Presence updates while the app is open." })] }), _jsx(Card, { title: "Next steps", subtitle: "A launch-team flow that reads well in interviews", children: _jsxs("ol", { className: "text-sm text-slate-700 space-y-2 list-decimal pl-5", children: [_jsx("li", { children: "Scan open incidents, confirm owner, and update the timeline." }), _jsx("li", { children: "Complete remaining checklist steps; validate on-site UI and auth." }), _jsx("li", { children: "Resolve incidents only after monitoring shows stability." })] }) })] })] }));
}
