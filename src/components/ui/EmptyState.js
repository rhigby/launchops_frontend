import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function EmptyState({ title, body, action, }) {
    return (_jsx("div", { className: "rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center", children: _jsxs("div", { className: "mx-auto max-w-md", children: [_jsx("div", { className: "text-base font-semibold text-slate-900", children: title }), _jsx("div", { className: "mt-2 text-sm text-slate-600", children: body }), action ? _jsx("div", { className: "mt-5 flex justify-center", children: action }) : null] }) }));
}
