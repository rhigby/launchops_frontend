import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAppSelector } from "../app/hooks";
import { selectAuth } from "../features/auth/authSlice";
import { oidcSignInRedirect } from "../services/oidc";
import Spinner from "../components/ui/Spinner";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const auth = useAppSelector(selectAuth);
  const location = useLocation();

  useEffect(() => {
    if (auth.status === "anonymous") {
      oidcSignInRedirect().catch(() => {});
    }
  }, [auth.status, location.pathname]);

  if (auth.status === "loading" || auth.status === "idle") {
    return (
      <div className="min-h-screen grid place-items-center">
        <Spinner label="Loading session…" />
      </div>
    );
  }

  if (auth.status === "anonymous") {
    return (
      <div className="min-h-screen grid place-items-center">
        <Spinner label="Redirecting to login…" />
      </div>
    );
  }

  if (auth.status === "error") {
    return (
      <div className="min-h-screen grid place-items-center p-6">
        <div className="max-w-lg w-full rounded-2xl border border-red-200 bg-red-50 p-5 shadow-sm">
          <div className="text-lg font-semibold text-slate-900">Authentication Error</div>
          <div className="text-sm text-slate-700 mt-2">
            {auth.error || "Unknown error"}
          </div>
          <div className="text-xs text-slate-600 mt-4">
            Verify your Auth0 settings in <code>.env</code> and the allowed URLs
            in the Auth0 dashboard.
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
