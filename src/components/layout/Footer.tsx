export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white relative z-20 shadow-[0_-2px_10px_rgba(2,6,10,0.20)]">
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div className="text-xs text-slate-600">
          © {new Date().getFullYear()} LaunchOps • Built by Ralph Higby
        </div>

        <div className="text-xs text-slate-600 flex flex-wrap gap-x-3 gap-y-1">
          <a className="hover:text-slate-900" href="https://rhigby.com" target="_blank" rel="noreferrer">
            rhigby.com
          </a>
          <span className="text-slate-300">•</span>
          <a className="hover:text-slate-900" href="mailto:ralph@rhigby.com">
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
