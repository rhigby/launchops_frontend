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
import {
  useGetChecklistsQuery,
  useGetChecklistQuery,
  useCreateChecklistMutation,
  useAddChecklistStepMutation,
  useToggleStepMutation,
  useDeleteChecklistMutation,
  useDeleteStepMutation,
} from "./checklistsApi";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

function pct(done: number, total: number) {
  if (!total) return 0;
  return Math.round((done / total) * 100);
}

function progressBarClass(p: number) {
  if (p >= 85) return "bg-emerald-600";
  if (p >= 60) return "bg-amber-500";
  if (p >= 30) return "bg-orange-500";
  return "bg-rose-600";
}

function useObjectUrl(file: File | null) {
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

function AuthedImage({
  imageId,
  alt,
  className,
}: {
  imageId: string;
  alt: string;
  className?: string;
}) {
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
        if (!imageId) return;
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
        if (alive) setUrl(objectUrl);
      } catch {
        if (alive) setErr("fetch_failed");
      }
    }

    run();
    return () => {
      alive = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [imageId, token]);

  if (err) return null;
  if (!url) return <div className="mt-2 text-xs text-slate-500">Loading image…</div>;

  return <img src={url} alt={alt} className={className} loading="lazy" />;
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
  const [openId, setOpenId] = useState<string | null>(null);
  const { data: activeChecklist } = useGetChecklistQuery(openId!, { skip: !openId });

  // Add step
  const [label, setLabel] = useState("");
  const [stepFile, setStepFile] = useState<File | null>(null);
  const stepPreview = useObjectUrl(stepFile);

  const list = (checklists || []) as any[];

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return list.filter((c) => !needle || String(c.title || "").toLowerCase().includes(needle));
  }, [list, q]);

  async function refreshAll() {
    await refetch();
  }

  async function handleCreateChecklist() {
    const trimmed = title.trim();
    if (trimmed.length < 2) return;

    await createChecklist({ title: trimmed }).unwrap();
    setTitle("");
    await refreshAll();
  }

  async function handleDeleteChecklist() {
    if (!openId) return;
    if (!confirm("Delete this checklist? This cannot be undone.")) return;

    await deleteChecklist({ checklistId: openId }).unwrap();

    setOpenId(null);
    await refreshAll();
  }

  async function handleAddStep() {
    if (!openId) return;
    const trimmed = label.trim();
    if (trimmed.length < 2 && !stepFile) return;

    let imageId: string | undefined = undefined;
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

  async function handleToggleStep(stepId: string) {
    if (!openId) return;
    // your API toggles server-side; payload is ONLY checklistId + stepId
    await toggleStep({ checklistId: openId, stepId }).unwrap();
    await refreshAll();
  }

  async function handleDeleteStep(stepId: string) {
    if (!openId) return;
    if (!confirm("Delete this step?")) return;

    await deleteStep({ checklistId: openId, stepId }).unwrap();
    await refreshAll();
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Go-live Checklists</div>
        <div className="text-sm text-slate-600 mt-1">
          Create checklists per launch. Attach screenshots for proof, configs, or notes.
        </div>
      </div>

      <Card title="Create checklist" subtitle="One per client/site/go-live">
        <div className="flex flex-col md:flex-row gap-2 md:items-center">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Checklist title (ex: Buffalo Go-live)"
          />
          <Button disabled={creating || title.trim().length < 2} onClick={handleCreateChecklist}>
            {creating ? "Creating…" : "Create"}
          </Button>

          <div className="md:ml-auto md:w-80">
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search checklists…" />
          </div>
        </div>
      </Card>

      {isLoading ? (
        <div className="text-sm text-slate-600">Loading…</div>
      ) : filtered.length === 0 ? (
        <EmptyState title="No checklists yet" body="Create a checklist and start adding steps." />
      ) : (
        <div className="grid gap-3 md:grid-cols-1">
          {filtered.map((c) => {
            const steps = (c.steps || []) as any[];
            const total = steps.length;
            const done = steps.filter((s) => !!s.done).length;
            const p = pct(done, total);

            return (
              <button
                key={c.id}
                onClick={() => setOpenId(c.id)}
                className="text-left rounded-2xl border border-slate-200 bg-white p-4 hover:bg-slate-50 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-slate-900">{c.title}</div>
                    <div className="text-xs text-slate-600 mt-1">
                      {done}/{total} done
                    </div>
                  </div>
                  <Badge tone={p >= 85 ? "success" : p >= 60 ? "warning" : "danger"}>{p}%</Badge>
                </div>

                <div className="mt-3 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-2 rounded-full ${progressBarClass(p)}`}
                    style={{ width: `${p}%` }}
                  />
                </div>

              </button>
            );
          })}
        </div>
      )}

      <Modal
        title={activeChecklist ? `Checklist: ${activeChecklist.title}` : "Checklist"}
        open={!!openId}
        onClose={() => {
          setOpenId(null);
          setLabel("");
          setStepFile(null);
        }}
      >
        {activeChecklist ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="neutral">{(activeChecklist.steps || []).length} steps</Badge>
              <div className="ml-auto flex gap-2">
                <Button variant="secondary" small onClick={refreshAll}>
                  Refresh
                </Button>
                <Button variant="danger" small disabled={deletingChecklist} onClick={handleDeleteChecklist}>
                  Delete checklist
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <div className="text-xs font-semibold text-slate-900 mb-2">Steps</div>

              {(activeChecklist.steps || []).length ? (
                <ul className="space-y-3">
                  {(activeChecklist.steps || []).map((s: any) => (
                    <li key={s.id} className="rounded-2xl border border-slate-200 bg-white p-3">
                      <div className="flex items-start justify-between gap-3">
                        <label className="flex items-start gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            className="mt-1"
                            checked={!!s.done}
                            disabled={toggling}
                            onChange={() => handleToggleStep(s.id)}
                          />
                          <div>
                            <div className={`text-sm ${s.done ? "line-through text-slate-500" : "text-slate-900"}`}>
                              {s.label ?? s.body}
                            </div>
                            <div className="text-xs text-slate-500 mt-1">
                              {s.done ? "Completed" : "Pending"}
                            </div>
                          </div>
                        </label>

                        <Button
                          small
                          variant="danger"
                          disabled={deletingStep}
                          onClick={() => handleDeleteStep(s.id)}
                        >
                          Delete
                        </Button>
                      </div>

                      {s.imageId || s.image_id ? (
                        <AuthedImage
                          imageId={String(s.imageId || s.image_id)}
                          alt="Step attachment"
                          className="mt-2 w-full max-h-80 object-contain rounded-2xl border border-slate-200 bg-white"
                        />
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-sm text-slate-600">No steps yet.</div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-3">
              <div className="text-xs font-semibold text-slate-900 mb-2">Add step</div>

              <Input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Step (ex: Confirm OAuth redirect + test logout callback)"
              />

              <div className="mt-2 flex flex-col md:flex-row gap-2 md:items-center md:justify-between">
               

                <div className="flex gap-2 justify-end">
                  <Button variant="secondary" onClick={() => setStepFile(null)} disabled={!stepFile}>
                    Clear
                  </Button>
                  <Button
                    disabled={(label.trim().length < 2 && !stepFile) || uploading || addingStep}
                    onClick={handleAddStep}
                  >
                    {uploading ? "Uploading…" : addingStep ? "Adding…" : "Add step"}
                  </Button>
                </div>
              </div>

              {stepPreview ? (
                <img
                  src={stepPreview}
                  alt="Step preview"
                  className="mt-3 w-full max-h-72 object-contain rounded-2xl border border-slate-200 bg-white"
                />
              ) : null}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
