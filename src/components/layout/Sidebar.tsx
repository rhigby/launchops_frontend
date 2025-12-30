import { NavLink } from "react-router-dom";
import Button from "../ui/Button";
import { oidcSignOutRedirect } from "../../services/oidc";

const base = "relative block rounded-xl px-4 py-2 text-sm font-medium transition";
const idle = "text-slate-700 hover:bg-slate-100 hover:text-slate-900";
const active = "bg-slate-900 text-white shadow-sm";

function Item({ to, label }: { to: string; label: string }) {
  return (
    <NavLink to={to} end={to === "/"} className={({ isActive }) => `${base} ${isActive ? active : idle}`}>
      {label}
    </NavLink>
  );
}

export default function Sidebar() {
  return (
    <aside className="h-full bg-white relative z-30" style={{ boxShadow: "6px 0 18px rgba(2, 6, 23, 0.18)" }}>
      <div className="p-4 md:p-6 flex flex-col h-full">
        <div className="mb-6">
          <div className="text-sm font-semibold text-slate-900">LaunchOps</div>
          <div className="text-xs text-slate-600 mt-1">
            Go-live checklists, incidents, and team coordination.
          </div>
        </div>

        <nav className="space-y-1">
          <Item to="/" label="Dashboard" />
          <Item to="/checklists" label="Go-live Checklists" />
          <Item to="/incidents" label="Incident Center" />
          <Item to="/messages" label="Team Messages" />
        </nav>

        {/* Drawer/footer actions */}
        <div className="mt-auto pt-4 border-t border-slate-200">
          <Button
            variant="ghost"
            className="w-full justify-start h-11 whitespace-nowrap"
            onClick={() => oidcSignOutRedirect()}
          >
            Log out
          </Button>

          <div className="mt-4 text-xs text-slate-500">
            On-site ready • typed state • RTK Query
          </div>
        </div>
      </div>
    </aside>
  );
}
