import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import ReactDOM from "react-dom";
export default function Modal({ title, open, onClose, children }) {
    const panelRef = useRef(null);
    const previouslyFocusedRef = useRef(null);
    const didFocusOnOpenRef = useRef(false);
    // Create/keep a portal root
    const portalElRef = useRef(null);
    if (!portalElRef.current && typeof document !== "undefined") {
        const el = document.createElement("div");
        el.setAttribute("data-modal-root", "true");
        portalElRef.current = el;
    }
    useEffect(() => {
        const el = portalElRef.current;
        if (!el)
            return;
        document.body.appendChild(el);
        return () => {
            try {
                document.body.removeChild(el);
            }
            catch {
                // ignore
            }
        };
    }, []);
    // Lock scroll while open
    useEffect(() => {
        if (!open)
            return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prev;
        };
    }, [open]);
    // Focus management: focus ONCE when opening, restore on close
    useEffect(() => {
        if (open) {
            previouslyFocusedRef.current = document.activeElement;
            didFocusOnOpenRef.current = false;
            queueMicrotask(() => {
                if (!panelRef.current || didFocusOnOpenRef.current)
                    return;
                didFocusOnOpenRef.current = true;
                const focusable = panelRef.current.querySelector('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
                (focusable ?? panelRef.current).focus();
            });
        }
        else {
            didFocusOnOpenRef.current = false;
            queueMicrotask(() => {
                previouslyFocusedRef.current?.focus?.();
            });
        }
    }, [open]);
    // ESC closes
    useEffect(() => {
        if (!open)
            return;
        const onKeyDown = (e) => {
            if (e.key === "Escape")
                onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [open, onClose]);
    if (!open)
        return null;
    const portalEl = portalElRef.current;
    if (!portalEl)
        return null;
    return ReactDOM.createPortal(_jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4", role: "dialog", "aria-modal": "true", "aria-label": title, children: [_jsx("div", { className: "absolute inset-0 bg-slate-900/50 backdrop-blur-sm", onMouseDown: (e) => {
                    if (e.target === e.currentTarget)
                        onClose();
                } }), _jsxs("div", { ref: panelRef, tabIndex: -1, className: "relative w-full max-w-2xl rounded-3xl bg-white shadow-2xl border border-slate-200 outline-none", children: [_jsxs("div", { className: "flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200", children: [_jsx("div", { className: "font-semibold text-slate-900", children: title }), _jsx("button", { type: "button", className: "rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-slate-300/40", onClick: onClose, "aria-label": "Close", children: "\u2715" })] }), _jsx("div", { className: "px-5 py-4", children: children })] })] }), portalEl);
}
