import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAppDispatch } from "./app/hooks";
import { hydrateFromOidcStorage, syncMe } from "./features/auth/authSlice";
import AppRoutes from "./routes/AppRoutes";
export default function App() {
    const location = useLocation();
    const dispatch = useAppDispatch();
    useEffect(() => {
        dispatch(hydrateFromOidcStorage()).unwrap().then((r) => {
            if (r?.ok)
                dispatch(syncMe());
        });
    }, [dispatch]);
    return _jsx(AppRoutes, {});
}
