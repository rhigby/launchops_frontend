import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAppSelector } from "../app/hooks";
import { selectAuth } from "../features/auth/authSlice";
import { oidcSignInRedirect } from "../services/oidc";
import Spinner from "../components/ui/Spinner";
export default function ProtectedRoute({ children }) {
    const auth = useAppSelector(selectAuth);
    const location = useLocation();
    useEffect(() => {
        if (auth.status === "anonymous") {
            oidcSignInRedirect().catch(() => { });
        }
    }, [auth.status, location.pathname]);
    if (auth.status === "loading" || auth.status === "idle") {
        return (_jsx("div", { className: "min-h-screen grid place-items-center", children: _jsx(Spinner, { label: "Loading session\u2026" }) }));
    }
    if (auth.status === "anonymous") {
        return (_jsx("div", { className: "min-h-screen grid place-items-center", children: _jsx(Spinner, { label: "Redirecting to login\u2026" }) }));
    }
    if (auth.status === "error") {
        return (_jsx("div", { className: "min-h-screen grid place-items-center p-6", children: _jsxs("div", { className: "max-w-lg w-full rounded-2xl border border-red-200 bg-red-50 p-5 shadow-sm", children: [_jsx("div", { className: "text-lg font-semibold text-slate-900", children: "Authentication Error" }), _jsx("div", { className: "text-sm text-slate-700 mt-2", children: auth.error || "Unknown error" }), _jsxs("div", { className: "text-xs text-slate-600 mt-4", children: ["Verify your Auth0 settings in ", _jsx("code", { children: ".env" }), " and the allowed URLs in the Auth0 dashboard."] })] }) }));
    }
    return _jsx(_Fragment, { children: children });
}
