import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import Footer from "./Footer";
export default function AppShell() {
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    // Close mobile nav on Escape
    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === "Escape")
                setMobileNavOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);
    // Lock body scroll when mobile nav is open
    useEffect(() => {
        document.body.style.overflow = mobileNavOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [mobileNavOpen]);
    return (_jsx("div", { className: "min-h-screen", children: _jsxs("div", { className: "min-h-screen grid grid-cols-1 md:grid-cols-[260px_1fr]", children: [_jsx("aside", { className: "hidden md:block min-h-screen bg-white relative z-30 shadow-md", children: _jsx("div", { className: "sticky top-0 h-screen overflow-auto", children: _jsx(Sidebar, {}) }) }), _jsxs("div", { className: "min-h-screen flex flex-col bg-slate-200", children: [_jsx(Topbar, { onOpenNav: () => setMobileNavOpen(true), isNavOpen: mobileNavOpen }), _jsx("main", { className: "flex-1 p-4 md:p-6 max-w-6xl mx-auto w-full", children: _jsx("div", { className: "rounded-3xl border border-slate-200 bg-white shadow-sm p-4 md:p-6", children: _jsx(Outlet, {}) }) }), _jsx(Footer, {})] }), mobileNavOpen && (_jsx("button", { type: "button", className: "fixed inset-0 z-40 bg-black/40 md:hidden", "aria-label": "Close menu", onClick: () => setMobileNavOpen(false) })), _jsxs("aside", { className: [
                        "fixed top-0 left-0 z-50 h-dvh w-[min(86vw,320px)] md:hidden",
                        "bg-white shadow-xl",
                        "transform transition-transform duration-200 ease-out",
                        mobileNavOpen ? "translate-x-0" : "-translate-x-full",
                    ].join(" "), "aria-label": "Mobile navigation", children: [_jsxs("div", { className: "h-14 px-3 flex items-center justify-between border-b border-slate-200", children: [_jsx("div", { className: "font-semibold text-slate-900", children: "Menu" }), _jsx("button", { type: "button", className: "h-10 w-10 grid place-items-center rounded-lg hover:bg-slate-100", "aria-label": "Close menu", onClick: () => setMobileNavOpen(false), children: "\u2715" })] }), _jsx("div", { onClick: () => setMobileNavOpen(false), className: "h-[calc(100dvh-56px)] overflow-auto", children: _jsx(Sidebar, {}) })] })] }) }));
}
