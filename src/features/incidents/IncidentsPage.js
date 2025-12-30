import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";
import { useUploadFileMutation } from "../uploads/uploadsApi";
import { useAppSelector } from "../../app/hooks";
import { selectAuth } from "../auth/authSlice";
import { useAddIncidentUpdateMutation, useCreateIncidentMutation, useDeleteIncidentMutation, useGetIncidentsQuery, useUpdateIncidentStatusMutation, } from "./incidentsApi";
const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";
function isClosedStatus(s) {
    return s === "resolved";
}
function isOpenBucket(s) {
    return s === "open" || s === "investigating" || s === "mitigated";
}
function statusTone(status) {
    if (status === "resolved")
        return "neutral";
    if (status === "mitigated")
        return "warning";
    return "danger";
}
function sevTone(sev) {
    return sev <= 1 ? "danger" : sev === 2 ? "warning" : "info";
}
function fmt(iso) {
    if (!iso)
        return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime()))
        return iso;
    return d.toLocaleString();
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
function AuthedImage({ imageId, alt, className, }) {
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
    if (err)
        return null;
    if (!url)
        return _jsx("div", { className: "mt-3 text-xs text-slate-500", children: "Loading image\u2026" });
    return _jsx("img", { src: url, alt: alt, className: className, loading: "lazy" });
}
export default function IncidentsPage() {
    const { data, isLoading, refetch } = useGetIncidentsQuery();
    const [createIncident, { isLoading: creating }] = useCreateIncidentMutation();
    const [addUpdate, { isLoading: addingUpdate }] = useAddIncidentUpdateMutation();
    const [updateStatus, { isLoading: savingStatus }] = useUpdateIncidentStatusMutation();
    const [deleteIncident, { isLoading: deleting }] = useDeleteIncidentMutation();
    const [uploadFile, { isLoading: uploading }] = useUploadFileMutation();
    const list = (data || []);
    // create
    const [newTitle, setNewTitle] = useState("");
    const [severity, setSeverity] = useState(2);
    const [createFile, setCreateFile] = useState(null);
    const createPreview = useObjectUrl(createFile);
    // filters
    const [q, setQ] = useState("");
    const [filter, setFilter] = useState("all");
    // modal
    const [openId, setOpenId] = useState(null);
    const [note, setNote] = useState("");
    const [updateFile, setUpdateFile] = useState(null);
    const updatePreview = useObjectUrl(updateFile);
    const items = useMemo(() => {
        const needle = q.trim().toLowerCase();
        return list
            .filter((i) => {
            if (filter === "open")
                return isOpenBucket(String(i.status || "open"));
            if (filter === "closed")
                return isClosedStatus(String(i.status || "open"));
            return true;
        })
            .filter((i) => !needle || String(i.title || "").toLowerCase().includes(needle));
    }, [list, q, filter]);
    const active = items.find((i) => i.id === openId) ||
        list.find((i) => i.id === openId) ||
        null;
    async function refreshIncidents() {
        await refetch();
    }
    async function handleCreate() {
        const title = newTitle.trim();
        if (title.length < 3)
            return;
        let imageId = undefined;
        if (createFile) {
            const up = await uploadFile(createFile).unwrap();
            imageId = up.id;
        }
        await createIncident({ title, severity, imageId }).unwrap();
        setNewTitle("");
        setSeverity(2);
        setCreateFile(null);
        await refreshIncidents();
    }
    async function handleAddUpdate() {
        if (!active)
            return;
        const trimmed = note.trim();
        if (trimmed.length < 2)
            return;
        let imageId = undefined;
        if (updateFile) {
            const up = await uploadFile(updateFile).unwrap();
            imageId = up.id;
        }
        await addUpdate({ incidentId: active.id, note: trimmed, imageId }).unwrap();
        setNote("");
        setUpdateFile(null);
        await refreshIncidents();
    }
    async function handleSetStatus(status) {
        if (!active)
            return;
        await updateStatus({ incidentId: active.id, status }).unwrap();
        await refreshIncidents();
    }
    async function handleDelete() {
        if (!active)
            return;
        if (!confirm("Delete this incident? This cannot be undone."))
            return;
        await deleteIncident({ incidentId: active.id }).unwrap();
        setOpenId(null);
        await refreshIncidents();
    }
    return (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("div", { className: "text-2xl md:text-3xl font-bold tracking-tight text-slate-900", children: "Incident Center" }), _jsx("div", { className: "text-sm text-slate-600 mt-1", children: "Track issues during go-lives, keep a clean timeline, and close confidently." })] }), _jsxs(Card, { title: "Create incident", subtitle: "Start a timeline the moment you see risk", children: [_jsxs("div", { className: "flex flex-col md:flex-row gap-2 md:items-center", children: [_jsx(Input, { value: newTitle, onChange: (e) => setNewTitle(e.target.value), placeholder: "Short title (ex: Login redirect loop in prod)" }), _jsxs("select", { className: "rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm", value: severity, onChange: (e) => setSeverity(Number(e.target.value)), "aria-label": "Severity", children: [_jsx("option", { value: 1, children: "Sev 1" }), _jsx("option", { value: 2, children: "Sev 2" }), _jsx("option", { value: 3, children: "Sev 3" }), _jsx("option", { value: 4, children: "Sev 4" })] }), _jsx("label", { className: "inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer", children: _jsx("input", { type: "file", accept: "image/*", className: "hidden", onChange: (e) => setCreateFile(e.target.files?.[0] || null) }) }), _jsx(Button, { disabled: creating || uploading || newTitle.trim().length < 3, onClick: handleCreate, children: uploading ? "Uploading…" : creating ? "Creating…" : "Create" })] }), createPreview ? (_jsx("img", { src: createPreview, alt: "Incident attachment preview", className: "mt-3 w-full max-h-72 object-contain rounded-2xl border border-slate-200 bg-white" })) : null] }), _jsxs("div", { className: "flex flex-col md:flex-row gap-2 md:items-center md:justify-between", children: [_jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { small: true, variant: filter === "all" ? "primary" : "secondary", onClick: () => setFilter("all"), children: "All" }), _jsx(Button, { small: true, variant: filter === "open" ? "primary" : "secondary", onClick: () => setFilter("open"), children: "Open" }), _jsx(Button, { small: true, variant: filter === "closed" ? "primary" : "secondary", onClick: () => setFilter("closed"), children: "Closed" }), _jsx(Button, { small: true, variant: "secondary", onClick: refreshIncidents, children: "Refresh" })] }), _jsx("div", { className: "md:w-80", children: _jsx(Input, { value: q, onChange: (e) => setQ(e.target.value), placeholder: "Search incidents\u2026" }) })] }), isLoading ? (_jsx("div", { className: "text-sm text-slate-600", children: "Loading\u2026" })) : items.length === 0 ? (_jsx(EmptyState, { title: "No incidents", body: "Create an incident to start tracking risk and updates." })) : (_jsx("div", { className: "grid gap-3", children: items.map((i) => (_jsxs("button", { onClick: () => setOpenId(i.id), className: "text-left rounded-2xl border border-slate-200 bg-white p-4 hover:bg-slate-50 transition", children: [_jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsxs("div", { children: [_jsx("div", { className: "font-semibold text-slate-900", children: i.title }), _jsxs("div", { className: "text-xs text-slate-600 mt-1", children: ["Created ", fmt(i.createdAt || i.created_at)] })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs(Badge, { tone: sevTone(Number(i.severity || 3)), children: ["Sev ", Number(i.severity || 3)] }), _jsx(Badge, { tone: statusTone(String(i.status || "open")), children: String(i.status || "open") })] })] }), i.imageId || i.image_id ? (_jsx(AuthedImage, { imageId: String(i.imageId || i.image_id), alt: "Incident attachment", className: "mt-3 w-full max-h-72 object-contain rounded-2xl border border-slate-200 bg-white" })) : null] }, i.id))) })), _jsx(Modal, { title: active ? active.title : "Incident", open: !!active, onClose: () => setOpenId(null), children: active ? (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsxs(Badge, { tone: sevTone(Number(active.severity || 3)), children: ["Sev ", Number(active.severity || 3)] }), _jsx(Badge, { tone: statusTone(String(active.status || "open")), children: String(active.status || "open") }), _jsxs("div", { className: "ml-auto flex flex-wrap gap-2", children: [_jsx(Button, { small: true, variant: "secondary", disabled: savingStatus, onClick: () => handleSetStatus("investigating"), children: "Investigating" }), _jsx(Button, { small: true, variant: "secondary", disabled: savingStatus, onClick: () => handleSetStatus("mitigated"), children: "Mitigated" }), _jsx(Button, { small: true, variant: "secondary", disabled: savingStatus, onClick: () => handleSetStatus("resolved"), children: "Resolve" }), _jsx(Button, { small: true, variant: "danger", disabled: deleting, onClick: handleDelete, children: "Delete" })] })] }), active.imageId || active.image_id ? (_jsx(AuthedImage, { imageId: String(active.imageId || active.image_id), alt: "Incident attachment", className: "w-full max-h-80 object-contain rounded-2xl border border-slate-200 bg-white" })) : null, _jsxs("div", { className: "rounded-2xl border border-slate-200 bg-slate-50 p-3", children: [_jsx("div", { className: "text-xs font-semibold text-slate-900 mb-2", children: "Timeline" }), _jsx("div", { className: "space-y-3", children: (active.updates || active.incidentUpdates || []).length ? ((active.updates || active.incidentUpdates || []).map((u) => (_jsxs("div", { className: "rounded-2xl border border-slate-200 bg-white p-3", children: [_jsxs("div", { className: "flex items-baseline justify-between gap-2", children: [_jsx("div", { className: "text-sm font-semibold text-slate-900", children: u.by || u.byLabel || u.by_label || "user" }), _jsx("div", { className: "text-xs text-slate-500", children: fmt(u.createdAt || u.created_at || u.at) })] }), _jsx("div", { className: "mt-1 text-sm text-slate-700 whitespace-pre-wrap", children: u.note || u.body }), u.imageId || u.image_id ? (_jsx(AuthedImage, { imageId: String(u.imageId || u.image_id), alt: "Update attachment", className: "mt-2 w-full max-h-72 object-contain rounded-2xl border border-slate-200 bg-white" })) : null] }, u.id)))) : (_jsx("div", { className: "text-sm text-slate-600", children: "No updates yet." })) })] }), _jsxs("div", { className: "rounded-2xl border border-slate-200 bg-white p-3", children: [_jsx("div", { className: "text-xs font-semibold text-slate-900 mb-2", children: "Add update" }), _jsx("textarea", { className: "w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-slate-300/40", rows: 4, value: note, onChange: (e) => setNote(e.target.value), placeholder: "What happened? What\u2019s next? Who owns the next step?" }), _jsxs("div", { className: "mt-2 flex flex-col md:flex-row gap-2 md:items-center md:justify-between", children: [_jsx("label", { className: "inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer", children: _jsx("input", { type: "file", accept: "image/*", className: "hidden", onChange: (e) => setUpdateFile(e.target.files?.[0] || null) }) }), _jsxs("div", { className: "flex gap-2 justify-end", children: [_jsx(Button, { variant: "secondary", onClick: () => setUpdateFile(null), disabled: !updateFile, children: "Clear" }), _jsx(Button, { disabled: note.trim().length < 2 || uploading || addingUpdate, onClick: handleAddUpdate, children: uploading ? "Uploading…" : addingUpdate ? "Saving…" : "Submit update" })] })] }), updatePreview ? (_jsx("img", { src: updatePreview, alt: "Update attachment preview", className: "mt-3 w-full max-h-72 object-contain rounded-2xl border border-slate-200 bg-white" })) : null] })] })) : null })] }));
}
