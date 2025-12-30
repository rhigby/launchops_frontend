import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import Footer from "./Footer";

export default function AppShell() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Close mobile nav on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileNavOpen(false);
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

  return (
    <div className="min-h-screen">
      <div className="min-h-screen grid grid-cols-1 md:grid-cols-[260px_1fr]">
        {/* Desktop sidebar */}
        <aside className="hidden md:block min-h-screen bg-white relative z-30 shadow-md">
          <div className="sticky top-0 h-screen overflow-auto">
            <Sidebar />
          </div>
        </aside>

        {/* Main column */}
        <div className="min-h-screen flex flex-col bg-slate-200">
          <Topbar onOpenNav={() => setMobileNavOpen(true)} isNavOpen={mobileNavOpen} />

          <main className="flex-1 p-4 md:p-6 max-w-6xl mx-auto w-full">
            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm p-4 md:p-6">
              <Outlet />
            </div>
          </main>

          <Footer />
        </div>

        {/* Mobile overlay */}
        {mobileNavOpen && (
          <button
            type="button"
            className="fixed inset-0 z-40 bg-black/40 md:hidden"
            aria-label="Close menu"
            onClick={() => setMobileNavOpen(false)}
          />
        )}

        {/* Mobile drawer */}
        <aside
          className={[
            "fixed top-0 left-0 z-50 h-dvh w-[min(86vw,320px)] md:hidden",
            "bg-white shadow-xl",
            "transform transition-transform duration-200 ease-out",
            mobileNavOpen ? "translate-x-0" : "-translate-x-full",
          ].join(" ")}
          aria-label="Mobile navigation"
        >
          <div className="h-14 px-3 flex items-center justify-between border-b border-slate-200">
            <div className="font-semibold text-slate-900">Menu</div>
            <button
              type="button"
              className="h-10 w-10 grid place-items-center rounded-lg hover:bg-slate-100"
              aria-label="Close menu"
              onClick={() => setMobileNavOpen(false)}
            >
              ✕
            </button>
          </div>

          {/* Close drawer after clicking any nav item */}
          <div
            onClick={() => setMobileNavOpen(false)}
            className="h-[calc(100dvh-56px)] overflow-auto"
          >
            <Sidebar />
          </div>
        </aside>
      </div>
    </div>
  );
}
