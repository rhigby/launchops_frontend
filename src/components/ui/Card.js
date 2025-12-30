import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function Card({ title, subtitle, children, }) {
    return (_jsxs("section", { className: "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow", children: [_jsx("div", { className: "flex items-start justify-between gap-3 pb-3 border-b border-slate-100", children: _jsxs("div", { children: [_jsx("div", { className: "text-sm font-semibold text-slate-900", children: title }), subtitle ? _jsx("div", { className: "text-xs text-slate-600 mt-1", children: subtitle }) : null] }) }), children ? _jsx("div", { className: "mt-4", children: children }) : null] }));
}
