import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import { useGetOnlineUsersQuery, useGetTeamMessagesQuery, usePostTeamMessageMutation, } from "./messagesApi";
import { useUploadFileMutation } from "../uploads/uploadsApi";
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
function ImagePreview({ file, onClear, }) {
    const [url, setUrl] = useState("");
    useEffect(() => {
        const u = URL.createObjectURL(file);
        setUrl(u);
        return () => URL.revokeObjectURL(u);
    }, [file]);
    return (_jsxs("div", { className: "mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-3", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { className: "text-xs text-slate-600 truncate", children: ["Attached: ", _jsx("span", { className: "font-medium text-slate-900", children: file.name })] }), _jsx("button", { type: "button", className: "text-xs font-medium text-slate-700 hover:text-slate-900", onClick: onClear, children: "Remove" })] }), _jsx("img", { src: url, alt: "Selected", className: "mt-2 w-full max-h-72 object-contain rounded-xl border border-slate-200 bg-white" })] }));
}
export default function MessagesPage() {
    const { data: onlineUsers } = useGetOnlineUsersQuery();
    const [postMsg, { isLoading: posting }] = usePostTeamMessageMutation();
    const [uploadFile, { isLoading: uploading }] = useUploadFileMutation();
    const [body, setBody] = useState("");
    const [file, setFile] = useState(null);
    // "lazy load" feed
    const [limit] = useState(50);
    const [cursor, setCursor] = useState(undefined);
    const { data: msgs, isLoading, refetch } = useGetTeamMessagesQuery(cursor ? { limit, before: cursor } : { limit });
    const onlineNames = useMemo(() => {
        const list = (onlineUsers || []);
        return list
            .map((u) => u.displayName || u.email || u.userSub)
            .filter(Boolean)
            .slice(0, 12);
    }, [onlineUsers]);
    const countOnline = onlineUsers?.length || 0;
    // Build a stable cursor for "load more"
    const lastMessageAt = useMemo(() => {
        if (!msgs || !msgs.length)
            return undefined;
        return msgs[msgs.length - 1]?.at;
    }, [msgs]);
    return (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("div", { className: "text-2xl md:text-3xl font-bold tracking-tight text-slate-900", children: "Team Messages" }), _jsxs("div", { className: "text-sm text-slate-600 mt-1", children: ["Shared team feed. Use ", _jsx("span", { className: "font-semibold", children: "@name" }), " to ping someone."] })] }), _jsxs("div", { className: "grid gap-4 lg:grid-cols-3", children: [_jsxs(Card, { title: "Online now", subtitle: "Active in the last ~90s", children: [_jsx("div", { className: "flex items-center gap-2 mb-3", children: _jsxs(Badge, { tone: countOnline ? "success" : "neutral", children: [countOnline, " online"] }) }), countOnline ? (_jsx("div", { className: "flex flex-wrap gap-2", children: onlineNames.map((n) => (_jsx(Badge, { tone: "info", children: n }, n))) })) : (_jsx("div", { className: "text-sm text-slate-600", children: "No active users right now." })), _jsx("div", { className: "mt-3 text-xs text-slate-600", children: "Presence updates while the app is open." })] }), _jsx("div", { className: "lg:col-span-2", children: _jsxs(Card, { title: "Message board", subtitle: "Deployment notes, blockers, and quick status updates", children: [_jsxs("div", { className: "flex flex-col gap-2", children: [_jsx(Input, { value: body, onChange: (e) => setBody(e.target.value), placeholder: "Write an update\u2026 (ex: @ralph OAuth callback fixed; redeploying now)" }), _jsxs("div", { className: "flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("label", { className: "inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer", children: [_jsx("input", { type: "file", accept: "image/*", className: "hidden", onChange: (e) => {
                                                                        const f = e.target.files?.[0] || null;
                                                                        setFile(f);
                                                                    } }), _jsx("span", { className: "rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm hover:bg-slate-50", children: "Attach image" })] }), file ? (_jsx("span", { className: "text-xs text-slate-600 truncate max-w-[220px]", children: file.name })) : (_jsx("span", { className: "text-xs text-slate-500", children: "Optional" }))] }), _jsxs("div", { className: "flex items-center justify-end gap-2", children: [_jsx(Button, { variant: "secondary", onClick: () => refetch(), disabled: isLoading, children: "Refresh" }), _jsx(Button, { disabled: (posting || uploading) || (!body.trim() && !file), onClick: async () => {
                                                                const text = body.trim();
                                                                if (!text && !file)
                                                                    return;
                                                                let imageId = null;
                                                                if (file) {
                                                                    const up = await uploadFile(file).unwrap();
                                                                    imageId = up.id;
                                                                }
                                                                await postMsg({ body: text || "(image)", page: "/messages", imageId }).unwrap();
                                                                setBody("");
                                                                setFile(null);
                                                            }, children: uploading ? "Uploading…" : posting ? "Posting…" : "Post" })] })] }), file ? _jsx(ImagePreview, { file: file, onClear: () => setFile(null) }) : null] }), _jsx("div", { className: "mt-4", children: isLoading ? (_jsx("div", { className: "text-sm text-slate-600", children: "Loading\u2026" })) : !msgs?.length ? (_jsx(EmptyState, { title: "No messages yet", body: "Post the first update (deployment notes, incident status, checklist blockers, etc.)." })) : (_jsxs(_Fragment, { children: [_jsx("ul", { className: "space-y-3", children: msgs.map((m) => (_jsxs("li", { className: "rounded-2xl border border-slate-200 bg-white p-3", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [_jsx("div", { className: "text-sm font-semibold text-slate-900", children: m.by }), _jsx("div", { className: "text-xs text-slate-600", children: new Date(m.at).toLocaleString() })] }), _jsx("div", { className: "mt-2 text-sm text-slate-800 leading-relaxed", children: highlightMentions(m.body) }), m.imageId ? (_jsx("img", { src: `${API_BASE}/uploads/${m.imageId}`, alt: "Attachment", className: "mt-3 w-full max-h-[420px] object-contain rounded-xl border border-slate-200 bg-white", loading: "lazy" })) : null] }, m.id))) }), _jsx("div", { className: "mt-4 flex justify-center", children: _jsx(Button, { variant: "secondary", disabled: !lastMessageAt, onClick: () => setCursor(lastMessageAt), children: "Load more" }) })] })) })] }) })] })] }));
}
