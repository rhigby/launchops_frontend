import React, { useEffect, useRef } from "react";
import ReactDOM from "react-dom";

type Props = {
  title: string;
  open: boolean;
  onClose: () => void;
  children?: React.ReactNode;
};

export default function Modal({ title, open, onClose, children }: Props) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const didFocusOnOpenRef = useRef(false);

  // Create/keep a portal root
  const portalElRef = useRef<HTMLDivElement | null>(null);
  if (!portalElRef.current && typeof document !== "undefined") {
    const el = document.createElement("div");
    el.setAttribute("data-modal-root", "true");
    portalElRef.current = el;
  }

  useEffect(() => {
    const el = portalElRef.current;
    if (!el) return;

    document.body.appendChild(el);
    return () => {
      try {
        document.body.removeChild(el);
      } catch {
        // ignore
      }
    };
  }, []);

  // Lock scroll while open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Focus management: focus ONCE when opening, restore on close
  useEffect(() => {
    if (open) {
      previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
      didFocusOnOpenRef.current = false;

      queueMicrotask(() => {
        if (!panelRef.current || didFocusOnOpenRef.current) return;
        didFocusOnOpenRef.current = true;

        const focusable = panelRef.current.querySelector<HTMLElement>(
          'button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'
        );
        (focusable ?? panelRef.current).focus();
      });
    } else {
      didFocusOnOpenRef.current = false;
      queueMicrotask(() => {
        previouslyFocusedRef.current?.focus?.();
      });
    }
  }, [open]);

  // ESC closes
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const portalEl = portalElRef.current;
  if (!portalEl) return null;

  return ReactDOM.createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      />

      {/* Panel */}
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative w-full max-w-2xl rounded-3xl bg-white shadow-2xl border border-slate-200 outline-none"
      >
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200">
          <div className="font-semibold text-slate-900">{title}</div>
          <button
            type="button"
            className="rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-slate-300/40"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="px-5 py-4">{children}</div>
      </div>
    </div>,
    portalEl
  );
}
