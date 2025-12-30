import { jsx as _jsx } from "react/jsx-runtime";
export default function Badge({ children, tone = "neutral", className = "", }) {
    const base = "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold border";
    const toneCls = tone === "success"
        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
        : tone === "warning"
            ? "bg-amber-50 text-amber-800 border-amber-200"
            : tone === "danger"
                ? "bg-rose-50 text-rose-800 border-rose-200"
                : tone === "info"
                    ? "bg-sky-50 text-sky-800 border-sky-200"
                    : "bg-slate-50 text-slate-700 border-slate-200";
    return _jsx("span", { className: `${base} ${toneCls} ${className}`, children: children });
}
