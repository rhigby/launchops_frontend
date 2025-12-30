import { telemetry } from "./telemetry";
const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";
export class HttpError extends Error {
    status;
    body;
    constructor(status, body, message) {
        super(message || `HTTP ${status}`);
        this.status = status;
        this.body = body;
    }
}
export async function http(path, opts = {}) {
    const url = path.startsWith("http") ? path : `${API_BASE}${path}`;
    const headers = new Headers(opts.headers || {});
    headers.set("Accept", "application/json");
    if (opts.body && !(opts.body instanceof FormData)) {
        headers.set("Content-Type", "application/json");
    }
    if (opts.token)
        headers.set("Authorization", `Bearer ${opts.token}`);
    const res = await fetch(url, { ...opts, headers });
    const text = await res.text();
    const data = text ? safeJson(text) : null;
    if (!res.ok) {
        telemetry.error("api_error", { path, status: res.status });
        throw new HttpError(res.status, data, data?.message);
    }
    return data;
}
function safeJson(text) {
    try {
        return JSON.parse(text);
    }
    catch {
        return text;
    }
}
