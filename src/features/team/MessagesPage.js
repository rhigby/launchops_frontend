import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useRef, useState } from "react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import Badge from "../../components/ui/Badge";
import Input from "../../components/ui/Input";
import { useLocation } from "react-router-dom";
import { useGetOnlineUsersQuery, useLazyGetMessagesPageQuery, useSendMessageMutation, } from "./teamApi";
import { useUploadFileMutation } from "../uploads/uploadsApi";
import { useAppSelector } from "../../app/hooks";
import { selectAuth } from "../auth/authSlice";
const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";
function highlightMentions(text) {
    const parts = [];
    const re = /@([a-zA-Z0-9_\-\.]+)/g;
    let last = 0;
    let m;
    while ((m = re.exec(text))) {
        if (m.index > last)
            parts.push({ t: text.slice(last, m.index), m: false });
        parts.push({ t: text.slice(m.index, m.index + m[0].length), m: true });
        last = m.index + m[0].length;
    }
    if (last < text.length)
        parts.push({ t: text.slice(last), m: false });
    return (_jsx(_Fragment, { children: parts.map((p, i) => p.m ? (_jsx("span", { className: "font-semibold text-sky-700", children: p.t }, i)) : (_jsx("span", { children: p.t }, i))) }));
}
function useObjectUrl(file) {
    const [url, setUrl] = useState("");
    useEffect(() => {
        if (!file) {
            setUrl("");
            return;
        }
        const u = URL.createObjectURL(file);
        setUrl(u);
        return () => URL.revokeObjectURL(u);
    }, [file]);
    return url;
}
function messageTimestamp(m) {
    const ts = m.createdAt ?? m.created_at ?? m.at ?? undefined;
    return typeof ts === "string" ? ts : undefined;
}
/**
 * Fetch an auth-protected upload and expose a blob URL for rendering.
 * (We can't use <img src="..."> directly because it can't attach Authorization headers.)
 */
function useAuthedImageUrl(imageId) {
    const token = useAppSelector(selectAuth).accessToken;
    const [url, setUrl] = useState("");
    const [err, setErr] = useState("");
    useEffect(() => {
        let alive = true;
        let objectUrl = "";
        async function run() {
            try {
                setErr("");
                setUrl("");
                if (!imageId)
                    return;
                if (!token) {
                    setErr("missing_token");
                    return;
                }
                const resp = await fetch(`${API_BASE}/uploads/${imageId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (!resp.ok) {
                    setErr(`http_${resp.status}`);
                    return;
                }
                const blob = await resp.blob();
                objectUrl = URL.createObjectURL(blob);
                if (alive)
                    setUrl(objectUrl);
            }
            catch {
                if (alive)
                    setErr("fetch_failed");
            }
        }
        run();
        return () => {
            alive = false;
            if (objectUrl)
                URL.revokeObjectURL(objectUrl);
        };
    }, [imageId, token]);
    return { url, err };
}
function ImageLightbox({ open, imageUrl, onClose, }) {
    if (!open)
        return null;
    return (_jsx("div", { className: "fixed inset-0 z-50 bg-black/70 p-4 flex items-center justify-center", onClick: onClose, role: "dialog", "aria-modal": "true", children: _jsxs("div", { className: "max-w-5xl w-full", onClick: (e) => e.stopPropagation(), children: [_jsx("div", { className: "flex justify-end mb-2", children: _jsx("button", { type: "button", onClick: onClose, className: "rounded-xl bg-white/90 hover:bg-white px-3 py-2 text-sm font-medium text-slate-800", children: "Close" }) }), _jsx("div", { className: "rounded-2xl overflow-hidden bg-white", children: _jsx("img", { src: imageUrl, alt: "Attachment", className: "w-full max-h-[85vh] object-contain" }) })] }) }));
}
function MessageImage({ imageId, onOpen, }) {
    const { url, err } = useAuthedImageUrl(imageId);
    if (err)
        return null;
    if (!url) {
        return _jsx("div", { className: "mt-3 text-xs text-slate-500", children: "Loading image\u2026" });
    }
    return (_jsxs("button", { type: "button", className: "mt-3 block w-full", onClick: () => onOpen(url), title: "Click to expand", children: [_jsx("img", { src: url, alt: "Attachment thumbnail", className: "w-full h-40 sm:h-44 object-cover rounded-xl border border-slate-200 bg-white", loading: "lazy" }), _jsx("div", { className: "mt-1 text-[11px] text-slate-500 text-left", children: "Tap to expand" })] }));
}
export default function MessagesPage() {
    const location = useLocation();
    const { data: onlineUsers } = useGetOnlineUsersQuery();
    const [trigger, { data: page, isFetching }] = useLazyGetMessagesPageQuery();
    const [sendMessage, { isLoading: sending }] = useSendMessageMutation();
    const [uploadFile, { isLoading: uploading }] = useUploadFileMutation();
    const [items, setItems] = useState([]);
    const [next, setNext] = useState(null);
    const [hasMore, setHasMore] = useState(true);
    const [body, setBody] = useState("");
    const [file, setFile] = useState(null);
    const preview = useObjectUrl(file);
    const [lightboxUrl, setLightboxUrl] = useState("");
    const scrollRef = useRef(null);
    useEffect(() => {
        // initial load
        trigger({ limit: 30 }, false);
    }, [trigger]);
    useEffect(() => {
        if (!page)
            return;
        setItems((prev) => {
            const seen = new Set(prev.map((m) => m.id));
            const merged = [...prev];
            for (const m of page.items || [])
                if (!seen.has(m.id))
                    merged.push(m);
            return merged;
        });
        setHasMore(!!page.hasMore);
        setNext(page.next ?? null);
    }, [page]);
    const onlineNames = useMemo(() => {
        const list = (onlineUsers || []);
        return list
            .map((u) => u.label || u.handle || u.userSub)
            .filter(Boolean)
            .slice(0, 12);
    }, [onlineUsers]);
    const countOnline = onlineUsers?.length || 0;
    async function refreshFeed() {
        setItems([]);
        setHasMore(true);
        setNext(null);
        // reset scroll position
        if (scrollRef.current)
            scrollRef.current.scrollTop = 0;
        // Force a fetch for the newest page (do NOT prefer cache)
        await trigger({ limit: 30 }, false);
    }
    async function loadMore() {
        if (!hasMore || !next || isFetching)
            return;
        await trigger({ limit: 30, before: next.before, beforeId: next.beforeId }, false);
    }
    function onScroll() {
        const el = scrollRef.current;
        if (!el)
            return;
        const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 140;
        if (nearBottom)
            loadMore();
    }
    return (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("div", { className: "text-2xl md:text-3xl font-bold tracking-tight text-slate-900", children: "Team Messages" }), _jsxs("div", { className: "text-sm text-slate-600 mt-1", children: ["Message board with infinite scroll. Use ", _jsx("span", { className: "font-semibold", children: "@name" }), " to ping someone."] })] }), _jsxs("div", { className: "grid gap-4 lg:grid-cols-3", children: [_jsxs(Card, { title: "Online now", subtitle: "Active in the last ~90s", children: [_jsx("div", { className: "flex items-center gap-2 mb-3", children: _jsxs(Badge, { tone: countOnline ? "success" : "neutral", children: [countOnline, " online"] }) }), countOnline ? (_jsx("div", { className: "flex flex-wrap gap-2", children: onlineNames.map((n) => (_jsx(Badge, { tone: "info", children: n }, n))) })) : (_jsx("div", { className: "text-sm text-slate-600", children: "No active users right now." }))] }), _jsx("div", { className: "lg:col-span-2", children: _jsx(Card, { title: "Message board", subtitle: "Deployment notes, blockers, and quick status updates", children: _jsxs("div", { className: "space-y-3", children: [_jsx(Input, { value: body, onChange: (e) => setBody(e.target.value), placeholder: "Write an update\u2026 (ex: @ralph OAuth callback fixed; redeploying now)" }), _jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("label", { className: "inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer", children: [_jsx("input", { type: "file", accept: "image/*", className: "hidden", onChange: (e) => setFile(e.target.files?.[0] || null) }), _jsx("span", { className: "rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm hover:bg-slate-50", children: "Attach image" })] }), file ? (_jsx("span", { className: "text-xs text-slate-600 truncate max-w-[220px]", children: file.name })) : (_jsx("span", { className: "text-xs text-slate-500", children: "Optional" }))] }), _jsx("div", { className: "flex items-center justify-end gap-2", children: _jsx(Button, { disabled: sending || uploading || (!body.trim() && !file), onClick: async () => {
                                                        const trimmed = body.trim();
                                                        if (!trimmed && !file)
                                                            return;
                                                        let imageId = null;
                                                        if (file) {
                                                            const up = await uploadFile(file).unwrap();
                                                            imageId = up.id;
                                                        }
                                                        await sendMessage({
                                                            body: trimmed || "(image)",
                                                            page: location.pathname,
                                                            imageId,
                                                        }).unwrap();
                                                        setBody("");
                                                        setFile(null);
                                                        // After posting, refresh the feed so the new message is definitely visible
                                                        await refreshFeed();
                                                    }, children: uploading ? "Uploading…" : sending ? "Posting…" : "Post" }) })] }), preview ? (_jsxs("div", { className: "rounded-2xl border border-slate-200 bg-slate-50 p-3", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { className: "text-xs text-slate-600 truncate", children: ["Attached: ", _jsx("span", { className: "font-medium text-slate-900", children: file?.name })] }), _jsx("button", { type: "button", className: "text-xs font-medium text-slate-700 hover:text-slate-900", onClick: () => setFile(null), children: "Remove" })] }), _jsx("img", { src: preview, alt: "Selected", className: "mt-2 w-full max-h-72 object-contain rounded-xl border border-slate-200 bg-white" })] })) : null, _jsx("div", { ref: scrollRef, onScroll: onScroll, className: "rounded-2xl border border-slate-200 bg-white p-3 h-[520px] overflow-auto", children: !items.length && isFetching ? (_jsx("div", { className: "text-sm text-slate-600", children: "Loading\u2026" })) : !items.length ? (_jsx(EmptyState, { title: "No messages yet", body: "Post the first update (deployment notes, incident status, checklist blockers, etc.)." })) : (_jsxs("ul", { className: "space-y-3", children: [items.map((m) => {
                                                    const ts = messageTimestamp(m);
                                                    return (_jsxs("li", { className: "rounded-2xl border border-slate-200 bg-white p-3", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [_jsx("div", { className: "text-sm font-semibold text-slate-900", children: m.by }), _jsx("div", { className: "text-xs text-slate-600", children: ts ? new Date(ts).toLocaleString() : "" })] }), _jsx("div", { className: "mt-2 text-sm text-slate-800 leading-relaxed", children: highlightMentions(m.body) }), m.imageId ? (_jsx(MessageImage, { imageId: m.imageId, onOpen: (url) => setLightboxUrl(url) })) : null] }, m.id));
                                                }), isFetching ? (_jsx("li", { className: "text-center text-xs text-slate-600 py-2", children: "Loading\u2026" })) : hasMore ? (_jsx("li", { className: "text-center py-2", children: _jsx(Button, { variant: "secondary", onClick: loadMore, children: "Load more" }) })) : (_jsx("li", { className: "text-center text-xs text-slate-500 py-2", children: "End of feed" }))] })) })] }) }) })] }), _jsx(ImageLightbox, { open: !!lightboxUrl, imageUrl: lightboxUrl, onClose: () => setLightboxUrl("") })] }));
}
