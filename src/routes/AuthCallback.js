import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { oidcHandleSignInCallback } from "../services/oidc";
import { useAppDispatch } from "../app/hooks";
import { hydrateFromOidcStorage, syncMe, setAuthError } from "../features/auth/authSlice";
import Spinner from "../components/ui/Spinner";
import { telemetry } from "../services/telemetry";
export default function AuthCallback() {
    const nav = useNavigate();
    const dispatch = useAppDispatch();
    const ran = useRef(false);
    useEffect(() => {
        // Prevent double-run in React 18 StrictMode (dev)
        if (ran.current)
            return;
        ran.current = true;
        (async () => {
            try {
                await oidcHandleSignInCallback();
                const r = await dispatch(hydrateFromOidcStorage()).unwrap();
                if (r?.ok)
                    await dispatch(syncMe()).unwrap();
                telemetry.event("login_success");
                // Remove ?code= &state= so refresh doesn't try to reuse a one-time code
                const base = import.meta.env.BASE_URL || "/";
                window.history.replaceState({}, document.title, base);
                nav("/", { replace: true });
            }
            catch (e) {
                dispatch(setAuthError(e?.message || "OIDC callback failed"));
                telemetry.error("login_failed", { message: e?.message });
            }
        })();
    }, [dispatch, nav]);
    return (_jsx("div", { className: "min-h-screen grid place-items-center", children: _jsx(Spinner, { label: "Signing you in\u2026" }) }));
}
