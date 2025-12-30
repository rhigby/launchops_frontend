import { jsx as _jsx } from "react/jsx-runtime";
import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { store } from "./app/store";
import App from "./App";
import "./styles.css";
async function boot() {
    // Start MSW in dev only (mocks /api/* calls)
    // const useMsw = import.meta.env.DEV || import.meta.env.VITE_USE_MSW === "true";
    // if (useMsw) {
    //   const { worker } = await import("./mocks/browser");
    //   await worker.start({ onUnhandledRequest: "bypass" });
    // }
    ReactDOM.createRoot(document.getElementById("root")).render(_jsx(React.StrictMode, { children: _jsx(Provider, { store: store, children: _jsx(BrowserRouter, { basename: import.meta.env.BASE_URL, children: _jsx(App, {}) }) }) }));
}
boot();
