import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function MiniBarChart({ items, max = 0, }) {
    const m = max || Math.max(1, ...items.map((i) => i.value));
    return (_jsx("div", { className: "space-y-2", children: items.map((i) => {
            const pct = Math.round((i.value / m) * 100);
            return (_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-20 text-xs text-slate-600", children: i.label }), _jsx("div", { className: "flex-1", children: _jsx("div", { className: "h-2 w-full rounded-full bg-slate-100 overflow-hidden", children: _jsx("div", { className: "h-2 rounded-full bg-slate-900 transition-all duration-500", style: { width: `${pct}%` } }) }) }), _jsx("div", { className: "w-10 text-right text-xs font-semibold text-slate-900", children: i.value })] }, i.label));
        }) }));
}
