import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { oidcHandleSignOutCallback } from "../services/oidc";
import { useAppDispatch } from "../app/hooks";
import { setAnonymous } from "../features/auth/authSlice";
import Spinner from "../components/ui/Spinner";
export default function LogoutCallback() {
    const nav = useNavigate();
    const dispatch = useAppDispatch();
    useEffect(() => {
        (async () => {
            try {
                await oidcHandleSignOutCallback();
            }
            finally {
                dispatch(setAnonymous());
                nav("/", { replace: true });
            }
        })();
    }, [dispatch, nav]);
    return (_jsx("div", { className: "min-h-screen grid place-items-center", children: _jsx(Spinner, { label: "Signing you out\u2026" }) }));
}
