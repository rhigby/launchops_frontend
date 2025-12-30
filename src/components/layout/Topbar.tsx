import { useAppSelector } from "../../app/hooks";
import { selectUserEmail, selectUserName } from "../../features/auth/authSelectors";
import Button from "../ui/Button";
import { oidcSignOutRedirect } from "../../services/oidc";

type TopbarProps = {
  onOpenNav?: () => void;
  isNavOpen?: boolean;
};

export default function Topbar({ onOpenNav }: TopbarProps) {
  const name = useAppSelector(selectUserName);
  const email = useAppSelector(selectUserEmail);

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-3">
        {/* Left side */}
        <div className="flex items-center gap-3">
          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={onOpenNav}
            aria-label="Open menu"
            className="md:hidden h-10 w-10 grid place-items-center rounded-lg hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-300"
          >
            {/* Simple hamburger icon */}
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>

          <img
            src={`${import.meta.env.BASE_URL}/public/launchops-logo.png`}
            alt="LaunchOps"
            className="h-10 w-10 rounded-xl object-contain bg-white ring-1 ring-slate-200"
          />

          <div>
            <div className="font-semibold leading-tight text-slate-900">
              LaunchOps
            </div>
            <div className="text-xs text-slate-600">
              Go-live readiness • incidents • team feed
            </div>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right">
            <div className="text-sm font-medium text-slate-900">{name}</div>
            <div className="text-xs text-slate-600">{email}</div>
          </div>

          

        </div>
      </div>
    </header>
  );
}
