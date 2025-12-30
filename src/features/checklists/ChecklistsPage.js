import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";
import { useUploadFileMutation } from "../uploads/uploadsApi";
import { useAppSelector } from "../../app/hooks";
import { selectAuth } from "../auth/authSlice";
import { useGetChecklistsQuery, useGetChecklistQuery, useCreateChecklistMutation, useAddChecklistStepMutation, useToggleStepMutation, useDeleteChecklistMutation, useDeleteStepMutation, } from "./checklistsApi";
const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";
function pct(done, total) {
    if (!total)
        return 0;
    return Math.round((done / total) * 100);
}
function progressBarClass(p) {
    if (p >= 85)
        return "bg-emerald-600";
    if (p >= 60)
        return "bg-amber-500";
    if (p >= 30)
        return "bg-orange-500";
    return "bg-rose-600";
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
        return _jsx("div", { className: "mt-2 text-xs text-slate-500", children: "Loading image\u2026" });
    return _jsx("img", { src: url, alt: alt, className: className, loading: "lazy" });
}
export default function ChecklistsPage() {
    const { data: checklists, isLoading, refetch } = useGetChecklistsQuery();
    const [createChecklist, { isLoading: creating }] = useCreateChecklistMutation();
    const [deleteChecklist, { isLoading: deletingChecklist }] = useDeleteChecklistMutation();
    const [addStep, { isLoading: addingStep }] = useAddChecklistStepMutation();
    const [toggleStep, { isLoading: toggling }] = useToggleStepMutation();
    const [deleteStep, { isLoading: deletingStep }] = useDeleteStepMutation();
    const [uploadFile, { isLoading: uploading }] = useUploadFileMutation();
    // Create checklist
    const [title, setTitle] = useState("");
    const [q, setQ] = useState("");
    // Modal open + fetch single checklist details
    const [openId, setOpenId] = useState(null);
    const { data: activeChecklist } = useGetChecklistQuery(openId, { skip: !openId });
    // Add step
    const [label, setLabel] = useState("");
    const [stepFile, setStepFile] = useState(null);
    const stepPreview = useObjectUrl(stepFile);
    const list = (checklists || []);
    const filtered = useMemo(() => {
        const needle = q.trim().toLowerCase();
        return list.filter((c) => !needle || String(c.title || "").toLowerCase().includes(needle));
    }, [list, q]);
    async function refreshAll() {
        await refetch();
    }
    async function handleCreateChecklist() {
        const trimmed = title.trim();
        if (trimmed.length < 2)
            return;
        await createChecklist({ title: trimmed }).unwrap();
        setTitle("");
        await refreshAll();
    }
    async function handleDeleteChecklist() {
        if (!openId)
            return;
        if (!confirm("Delete this checklist? This cannot be undone."))
            return;
        await deleteChecklist({ checklistId: openId }).unwrap();
        setOpenId(null);
        await refreshAll();
    }
    async function handleAddStep() {
        if (!openId)
            return;
        const trimmed = label.trim();
        if (trimmed.length < 2 && !stepFile)
            return;
        let imageId = undefined;
        if (stepFile) {
            const up = await uploadFile(stepFile).unwrap();
            imageId = up.id;
        }
        await addStep({
            checklistId: openId,
            label: trimmed || "(image)",
            ...(imageId ? { imageId } : {}),
        }).unwrap();
        setLabel("");
        setStepFile(null);
        // refresh both: modal detail + list summary
        await refreshAll();
    }
    async function handleToggleStep(stepId) {
        if (!openId)
            return;
        // your API toggles server-side; payload is ONLY checklistId + stepId
        await toggleStep({ checklistId: openId, stepId }).unwrap();
        await refreshAll();
    }
    async function handleDeleteStep(stepId) {
        if (!openId)
            return;
        if (!confirm("Delete this step?"))
            return;
        await deleteStep({ checklistId: openId, stepId }).unwrap();
        await refreshAll();
    }
    return (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("div", { className: "text-2xl md:text-3xl font-bold tracking-tight text-slate-900", children: "Go-live Checklists" }), _jsx("div", { className: "text-sm text-slate-600 mt-1", children: "Create checklists per launch. Attach screenshots for proof, configs, or notes." })] }), _jsx(Card, { title: "Create checklist", subtitle: "One per client/site/go-live", children: _jsxs("div", { className: "flex flex-col md:flex-row gap-2 md:items-center", children: [_jsx(Input, { value: title, onChange: (e) => setTitle(e.target.value), placeholder: "Checklist title (ex: Buffalo Go-live)" }), _jsx(Button, { disabled: creating || title.trim().length < 2, onClick: handleCreateChecklist, children: creating ? "Creating…" : "Create" }), _jsx("div", { className: "md:ml-auto md:w-80", children: _jsx(Input, { value: q, onChange: (e) => setQ(e.target.value), placeholder: "Search checklists\u2026" }) })] }) }), isLoading ? (_jsx("div", { className: "text-sm text-slate-600", children: "Loading\u2026" })) : filtered.length === 0 ? (_jsx(EmptyState, { title: "No checklists yet", body: "Create a checklist and start adding steps." })) : (_jsx("div", { className: "grid gap-3 md:grid-cols-1", children: filtered.map((c) => {
                    const steps = (c.steps || []);
                    const total = steps.length;
                    const done = steps.filter((s) => !!s.done).length;
                    const p = pct(done, total);
                    return (_jsxs("button", { onClick: () => setOpenId(c.id), className: "text-left rounded-2xl border border-slate-200 bg-white p-4 hover:bg-slate-50 transition", children: [_jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsxs("div", { children: [_jsx("div", { className: "font-semibold text-slate-900", children: c.title }), _jsxs("div", { className: "text-xs text-slate-600 mt-1", children: [done, "/", total, " done"] })] }), _jsxs(Badge, { tone: p >= 85 ? "success" : p >= 60 ? "warning" : "danger", children: [p, "%"] })] }), _jsx("div", { className: "mt-3 h-2 rounded-full bg-slate-100 overflow-hidden", children: _jsx("div", { className: `h-2 rounded-full ${progressBarClass(p)}`, style: { width: `${p}%` } }) })] }, c.id));
                }) })), _jsx(Modal, { title: activeChecklist ? `Checklist: ${activeChecklist.title}` : "Checklist", open: !!openId, onClose: () => {
                    setOpenId(null);
                    setLabel("");
                    setStepFile(null);
                }, children: activeChecklist ? (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsxs(Badge, { tone: "neutral", children: [(activeChecklist.steps || []).length, " steps"] }), _jsxs("div", { className: "ml-auto flex gap-2", children: [_jsx(Button, { variant: "secondary", small: true, onClick: refreshAll, children: "Refresh" }), _jsx(Button, { variant: "danger", small: true, disabled: deletingChecklist, onClick: handleDeleteChecklist, children: "Delete checklist" })] })] }), _jsxs("div", { className: "rounded-2xl border border-slate-200 bg-slate-50 p-3", children: [_jsx("div", { className: "text-xs font-semibold text-slate-900 mb-2", children: "Steps" }), (activeChecklist.steps || []).length ? (_jsx("ul", { className: "space-y-3", children: (activeChecklist.steps || []).map((s) => (_jsxs("li", { className: "rounded-2xl border border-slate-200 bg-white p-3", children: [_jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsxs("label", { className: "flex items-start gap-3 cursor-pointer", children: [_jsx("input", { type: "checkbox", className: "mt-1", checked: !!s.done, disabled: toggling, onChange: () => handleToggleStep(s.id) }), _jsxs("div", { children: [_jsx("div", { className: `text-sm ${s.done ? "line-through text-slate-500" : "text-slate-900"}`, children: s.label ?? s.body }), _jsx("div", { className: "text-xs text-slate-500 mt-1", children: s.done ? "Completed" : "Pending" })] })] }), _jsx(Button, { small: true, variant: "danger", disabled: deletingStep, onClick: () => handleDeleteStep(s.id), children: "Delete" })] }), s.imageId || s.image_id ? (_jsx(AuthedImage, { imageId: String(s.imageId || s.image_id), alt: "Step attachment", className: "mt-2 w-full max-h-80 object-contain rounded-2xl border border-slate-200 bg-white" })) : null] }, s.id))) })) : (_jsx("div", { className: "text-sm text-slate-600", children: "No steps yet." }))] }), _jsxs("div", { className: "rounded-2xl border border-slate-200 bg-white p-3", children: [_jsx("div", { className: "text-xs font-semibold text-slate-900 mb-2", children: "Add step" }), _jsx(Input, { value: label, onChange: (e) => setLabel(e.target.value), placeholder: "Step (ex: Confirm OAuth redirect + test logout callback)" }), _jsx("div", { className: "mt-2 flex flex-col md:flex-row gap-2 md:items-center md:justify-between", children: _jsxs("div", { className: "flex gap-2 justify-end", children: [_jsx(Button, { variant: "secondary", onClick: () => setStepFile(null), disabled: !stepFile, children: "Clear" }), _jsx(Button, { disabled: (label.trim().length < 2 && !stepFile) || uploading || addingStep, onClick: handleAddStep, children: uploading ? "Uploading…" : addingStep ? "Adding…" : "Add step" })] }) }), stepPreview ? (_jsx("img", { src: stepPreview, alt: "Step preview", className: "mt-3 w-full max-h-72 object-contain rounded-2xl border border-slate-200 bg-white" })) : null] })] })) : null })] }));
}
