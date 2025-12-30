import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import {
  useAddChecklistStepMutation,
  useDeleteStepMutation,
  useGetChecklistQuery,
  useToggleStepMutation,
} from "./checklistsApi";
import { useUploadFileMutation } from "../uploads/uploadsApi";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

function useObjectUrl(file: File | null) {
  const [url, setUrl] = useState("");
  // create a stable object URL for previews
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

export default function ChecklistDetailPage() {
  const { id = "" } = useParams();
  const { data, isLoading } = useGetChecklistQuery(id);
  const [toggle] = useToggleStepMutation();
  const [addStep, { isLoading: adding }] = useAddChecklistStepMutation();
  const [deleteStep] = useDeleteStepMutation();
  const [uploadFile, { isLoading: uploading }] = useUploadFileMutation();

  const [label, setLabel] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const preview = useObjectUrl(file);

  const p = useMemo(() => {
    const total = data?.steps?.length || 0;
    const done = data?.steps?.filter((s: any) => s.done).length || 0;
    const pct = total ? Math.round((done / total) * 100) : 0;
    return { total, done, pct };
  }, [data]);

  if (isLoading) {
    return <div className="text-sm text-slate-600">Loading…</div>;
  }

  if (!data) {
    return (
      <EmptyState
        title="Checklist not found"
        body="It may have been deleted, or you may not have access."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-2xl font-semibold text-slate-900">{data.title}</div>
          <div className="text-sm text-slate-600 mt-1">
            Manage steps, attach screenshots, and toggle progress as you go.
          </div>
        </div>

        <Link to="/checklists" className="text-sm font-medium text-sky-700 hover:text-sky-800">
          ← Back
        </Link>
      </div>

      <Card title="Progress" subtitle="At-a-glance readiness">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge tone={p.pct >= 85 ? "success" : p.pct >= 60 ? "warning" : "neutral"}>
            {p.done}/{p.total} • {p.pct}%
          </Badge>
          <div className="h-2 w-full md:w-2/3 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-2 rounded-full bg-slate-900" style={{ width: `${p.pct}%` }} />
          </div>
        </div>
      </Card>

      <Card title="Steps" subtitle="Toggle as you complete them">
        {data.steps?.length ? (
          <ul className="space-y-2">
            {data.steps.map((s: any) => (
              <li
                key={s.id}
                className="rounded-2xl border border-slate-200 bg-white p-3 flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    className="text-left flex-1"
                    onClick={() => toggle({ checklistId: data.id, stepId: s.id }).unwrap()}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`h-5 w-5 rounded-md border flex items-center justify-center ${
                          s.done ? "bg-slate-900 border-slate-900" : "bg-white border-slate-300"
                        }`}
                        aria-hidden
                      >
                        {s.done ? <div className="h-2 w-2 rounded-sm bg-white" /> : null}
                      </div>
                      <div className={`text-sm ${s.done ? "line-through text-slate-500" : "text-slate-900"}`}>
                        {s.label}
                      </div>
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      Updated {new Date(s.updatedAt).toLocaleString()} • {s.updatedBy}
                    </div>
                  </button>

                  <Button
                    small
                    variant="danger"
                    onClick={async () => {
                      if (!confirm("Delete this step?")) return;
                      await deleteStep({ checklistId: data.id, stepId: s.id }).unwrap();
                    }}
                  >
                    Delete
                  </Button>
                </div>

                {s.imageId ? (
                  <img
                    src={`${API_BASE}/uploads/${s.imageId}`}
                    alt="Step attachment"
                    className="w-full max-h-72 object-contain rounded-xl border border-slate-200 bg-white"
                    loading="lazy"
                  />
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No steps yet" body="Add the first step to start tracking readiness." />
        )}

        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-sm font-semibold text-slate-900">Add a step</div>

          <div className="mt-3 flex flex-col md:flex-row gap-2">
            <Input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Ex: Verify OAuth redirect + session persistence"
            />
            <Button
              disabled={!label.trim() || adding || uploading}
              onClick={async () => {
                const trimmed = label.trim();
                if (!trimmed) return;

                let imageId: string | null = null;
                if (file) {
                  const up = await uploadFile(file).unwrap();
                  imageId = up.id;
                }

                await addStep({ checklistId: data.id, label: trimmed, imageId }).unwrap();
                setLabel("");
                setFile(null);
              }}
            >
              {uploading ? "Uploading…" : adding ? "Adding…" : "Add"}
            </Button>
          </div>

          <div className="mt-2 flex items-center gap-2">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              
            </label>

            {file ? (
              <button
                type="button"
                className="text-xs font-medium text-slate-700 hover:text-slate-900"
                onClick={() => setFile(null)}
              >
                Remove
              </button>
            ) : (
              <span className="text-xs text-slate-500">Optional</span>
            )}
          </div>

          {preview ? (
            <img
              src={preview}
              alt="Step attachment preview"
              className="mt-3 w-full max-h-72 object-contain rounded-xl border border-slate-200 bg-white"
            />
          ) : null}
        </div>
      </Card>
    </div>
  );
}
