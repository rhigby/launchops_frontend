import { jsx as _jsx } from "react/jsx-runtime";
export default function Toast({ message }) {
    return (_jsx("div", { className: "rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm", children: message }));
}
