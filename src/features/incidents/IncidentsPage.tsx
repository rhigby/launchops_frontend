import { useEffect, useMemo, useRef, useState } from "react";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";
import { useUploadFileMutation } from "../uploads/uploadsApi";
import { useAppSelector } from "../../app/hooks";
import { selectAuth } from "../auth/authSlice";
import {
  useAddIncidentUpdateMutation,
  useCreateIncidentMutation,
  useDeleteIncidentMutation,
  useGetIncidentsQuery,
  useUpdateIncidentStatusMutation,
} from "./incidentsApi";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

type Status = "open" | "investigating" | "mitigated" | "resolved";
type Filter = "all" | "open" | "closed";

function isClosedStatus(s: string) {
  return s === "resolved";
}
function isOpenBucket(s: string) {
  return s === "open" || s === "investigating" || s === "mitigated";
}

function statusTone(status: string) {
  if (status === "resolved") return "neutral";
  if (status === "mitigated") return "warning";
  return "danger";
}

function sevTone(sev: number) {
  return sev <= 1 ? "danger" : sev === 2 ? "warning" : "info";
}

function fmt(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString();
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
  if (!url) return <div className="mt-3 text-xs text-slate-500">Loading image…</div>;

  return <img src={url} alt={alt} className={className} loading="lazy" />;
}

export default function IncidentsPage() {
  const { data, isLoading, refetch } = useGetIncidentsQuery();
  const [createIncident, { isLoading: creating }] = useCreateIncidentMutation();
  const [addUpdate, { isLoading: addingUpdate }] = useAddIncidentUpdateMutation();
  const [updateStatus, { isLoading: savingStatus }] = useUpdateIncidentStatusMutation();
  const [deleteIncident, { isLoading: deleting }] = useDeleteIncidentMutation();
  const [uploadFile, { isLoading: uploading }] = useUploadFileMutation();

  const list = (data || []) as any[];

  // create
  const [newTitle, setNewTitle] = useState("");
  const [severity, setSeverity] = useState(2);
  const [createFile, setCreateFile] = useState<File | null>(null);
  const createPreview = useObjectUrl(createFile);

  // filters
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  // modal
  const [openId, setOpenId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [updateFile, setUpdateFile] = useState<File | null>(null);
  const updatePreview = useObjectUrl(updateFile);

  const items = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return list
      .filter((i) => {
        if (filter === "open") return isOpenBucket(String(i.status || "open"));
        if (filter === "closed") return isClosedStatus(String(i.status || "open"));
        return true;
      })
      .filter((i) => !needle || String(i.title || "").toLowerCase().includes(needle));
  }, [list, q, filter]);

  const active =
    items.find((i) => i.id === openId) ||
    list.find((i) => i.id === openId) ||
    null;

  async function refreshIncidents() {
    await refetch();
  }

  async function handleCreate() {
    const title = newTitle.trim();
    if (title.length < 3) return;

    let imageId: string | undefined = undefined;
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
    if (!active) return;
    const trimmed = note.trim();
    if (trimmed.length < 2) return;

    let imageId: string | undefined = undefined;
    if (updateFile) {
      const up = await uploadFile(updateFile).unwrap();
      imageId = up.id;
    }

    await addUpdate({ incidentId: active.id, note: trimmed, imageId }).unwrap();
    setNote("");
    setUpdateFile(null);
    await refreshIncidents();
  }

  async function handleSetStatus(status: Status) {
    if (!active) return;
    await updateStatus({ incidentId: active.id, status }).unwrap();
    await refreshIncidents();
  }

  async function handleDelete() {
    if (!active) return;
    if (!confirm("Delete this incident? This cannot be undone.")) return;
    await deleteIncident({ incidentId: active.id }).unwrap();
    setOpenId(null);
    await refreshIncidents();
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
          Incident Center
        </div>
        <div className="text-sm text-slate-600 mt-1">
          Track issues during go-lives, keep a clean timeline, and close confidently.
        </div>
      </div>

      <Card title="Create incident" subtitle="Start a timeline the moment you see risk">
        <div className="flex flex-col md:flex-row gap-2 md:items-center">
          <Input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Short title (ex: Login redirect loop in prod)"
          />

          <select
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            value={severity}
            onChange={(e) => setSeverity(Number(e.target.value))}
            aria-label="Severity"
          >
            <option value={1}>Sev 1</option>
            <option value={2}>Sev 2</option>
            <option value={3}>Sev 3</option>
            <option value={4}>Sev 4</option>
          </select>

          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setCreateFile(e.target.files?.[0] || null)}
            />
            
          </label>

          <Button disabled={creating || uploading || newTitle.trim().length < 3} onClick={handleCreate}>
            {uploading ? "Uploading…" : creating ? "Creating…" : "Create"}
          </Button>
        </div>

        {createPreview ? (
          <img
            src={createPreview}
            alt="Incident attachment preview"
            className="mt-3 w-full max-h-72 object-contain rounded-2xl border border-slate-200 bg-white"
          />
        ) : null}
      </Card>

      <div className="flex flex-col md:flex-row gap-2 md:items-center md:justify-between">
        <div className="flex gap-2">
          <Button small variant={filter === "all" ? "primary" : "secondary"} onClick={() => setFilter("all")}>
            All
          </Button>
          <Button small variant={filter === "open" ? "primary" : "secondary"} onClick={() => setFilter("open")}>
            Open
          </Button>
          <Button small variant={filter === "closed" ? "primary" : "secondary"} onClick={() => setFilter("closed")}>
            Closed
          </Button>
          <Button small variant="secondary" onClick={refreshIncidents}>
            Refresh
          </Button>
        </div>

        <div className="md:w-80">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search incidents…" />
        </div>
      </div>

      {isLoading ? (
        <div className="text-sm text-slate-600">Loading…</div>
      ) : items.length === 0 ? (
        <EmptyState title="No incidents" body="Create an incident to start tracking risk and updates." />
      ) : (
        <div className="grid gap-3">
          {items.map((i) => (
            <button
              key={i.id}
              onClick={() => setOpenId(i.id)}
              className="text-left rounded-2xl border border-slate-200 bg-white p-4 hover:bg-slate-50 transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold text-slate-900">{i.title}</div>
                  <div className="text-xs text-slate-600 mt-1">
                    Created {fmt(i.createdAt || i.created_at)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={sevTone(Number(i.severity || 3))}>Sev {Number(i.severity || 3)}</Badge>
                  <Badge tone={statusTone(String(i.status || "open"))}>{String(i.status || "open")}</Badge>
                </div>
              </div>

              {i.imageId || i.image_id ? (
                <AuthedImage
                  imageId={String(i.imageId || i.image_id)}
                  alt="Incident attachment"
                  className="mt-3 w-full max-h-72 object-contain rounded-2xl border border-slate-200 bg-white"
                />
              ) : null}
            </button>
          ))}
        </div>
      )}

      <Modal title={active ? active.title : "Incident"} open={!!active} onClose={() => setOpenId(null)}>
        {active ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={sevTone(Number(active.severity || 3))}>Sev {Number(active.severity || 3)}</Badge>
              <Badge tone={statusTone(String(active.status || "open"))}>{String(active.status || "open")}</Badge>

              <div className="ml-auto flex flex-wrap gap-2">
                <Button small variant="secondary" disabled={savingStatus} onClick={() => handleSetStatus("investigating")}>
                  Investigating
                </Button>
                <Button small variant="secondary" disabled={savingStatus} onClick={() => handleSetStatus("mitigated")}>
                  Mitigated
                </Button>
                <Button small variant="secondary" disabled={savingStatus} onClick={() => handleSetStatus("resolved")}>
                  Resolve
                </Button>
                <Button small variant="danger" disabled={deleting} onClick={handleDelete}>
                  Delete
                </Button>
              </div>
            </div>

            {active.imageId || active.image_id ? (
              <AuthedImage
                imageId={String(active.imageId || active.image_id)}
                alt="Incident attachment"
                className="w-full max-h-80 object-contain rounded-2xl border border-slate-200 bg-white"
              />
            ) : null}

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <div className="text-xs font-semibold text-slate-900 mb-2">Timeline</div>

              <div className="space-y-3">
                {(active.updates || active.incidentUpdates || []).length ? (
                  (active.updates || active.incidentUpdates || []).map((u: any) => (
                    <div key={u.id} className="rounded-2xl border border-slate-200 bg-white p-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="text-sm font-semibold text-slate-900">{u.by || u.byLabel || u.by_label || "user"}</div>
                        <div className="text-xs text-slate-500">{fmt(u.createdAt || u.created_at || u.at)}</div>
                      </div>
                      <div className="mt-1 text-sm text-slate-700 whitespace-pre-wrap">{u.note || u.body}</div>

                      {u.imageId || u.image_id ? (
                        <AuthedImage
                          imageId={String(u.imageId || u.image_id)}
                          alt="Update attachment"
                          className="mt-2 w-full max-h-72 object-contain rounded-2xl border border-slate-200 bg-white"
                        />
                      ) : null}
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-slate-600">No updates yet.</div>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-3">
              <div className="text-xs font-semibold text-slate-900 mb-2">Add update</div>

              <textarea
                className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-slate-300/40"
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What happened? What’s next? Who owns the next step?"
              />

              <div className="mt-2 flex flex-col md:flex-row gap-2 md:items-center md:justify-between">
                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setUpdateFile(e.target.files?.[0] || null)}
                  />
                  
                </label>

                <div className="flex gap-2 justify-end">
                  <Button variant="secondary" onClick={() => setUpdateFile(null)} disabled={!updateFile}>
                    Clear
                  </Button>
                  <Button disabled={note.trim().length < 2 || uploading || addingUpdate} onClick={handleAddUpdate}>
                    {uploading ? "Uploading…" : addingUpdate ? "Saving…" : "Submit update"}
                  </Button>
                </div>
              </div>

              {updatePreview ? (
                <img
                  src={updatePreview}
                  alt="Update attachment preview"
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
