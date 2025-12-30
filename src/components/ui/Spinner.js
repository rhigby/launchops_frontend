import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function Spinner({ label }) {
    return (_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "h-5 w-5 rounded-full border-2 border-slate-300 border-t-slate-900 animate-spin", "aria-hidden": "true" }), label ? _jsx("div", { className: "text-sm text-slate-600", children: label }) : null] }));
}
