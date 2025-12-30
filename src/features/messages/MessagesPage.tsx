import { useEffect, useMemo, useState } from "react";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import {
  useGetOnlineUsersQuery,
  useGetTeamMessagesQuery,
  usePostTeamMessageMutation,
  type TeamMessage,
  type OnlineUser,
} from "./messagesApi";
import { useUploadFileMutation } from "../uploads/uploadsApi";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

function highlightMentions(text: string) {
  const parts: Array<{ t: string; m: boolean }> = [];
  const re = /@([a-zA-Z0-9_\-\.]+)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push({ t: text.slice(last, m.index), m: false });
    parts.push({ t: text.slice(m.index, m.index + m[0].length), m: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ t: text.slice(last), m: false });

  return (
    <>
      {parts.map((p, i) =>
        p.m ? (
          <span key={i} className="font-semibold text-sky-700">
            {p.t}
          </span>
        ) : (
          <span key={i}>{p.t}</span>
        )
      )}
    </>
  );
}

function ImagePreview({
  file,
  onClear,
}: {
  file: File;
  onClear: () => void;
}) {
  const [url, setUrl] = useState<string>("");

  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  return (
    <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs text-slate-600 truncate">
          Attached: <span className="font-medium text-slate-900">{file.name}</span>
        </div>
        <button
          type="button"
          className="text-xs font-medium text-slate-700 hover:text-slate-900"
          onClick={onClear}
        >
          Remove
        </button>
      </div>
      <img
        src={url}
        alt="Selected"
        className="mt-2 w-full max-h-72 object-contain rounded-xl border border-slate-200 bg-white"
      />
    </div>
  );
}

export default function MessagesPage() {
  const { data: onlineUsers } = useGetOnlineUsersQuery();
  const [postMsg, { isLoading: posting }] = usePostTeamMessageMutation();
  const [uploadFile, { isLoading: uploading }] = useUploadFileMutation();

  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);

  // "lazy load" feed
  const [limit] = useState(50);
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const { data: msgs, isLoading, refetch } = useGetTeamMessagesQuery(
    cursor ? { limit, before: cursor } : { limit }
  );

  const onlineNames = useMemo(() => {
    const list = (onlineUsers || []) as OnlineUser[];
    return list
      .map((u) => u.displayName || u.email || u.userSub)
      .filter(Boolean)
      .slice(0, 12);
  }, [onlineUsers]);

  const countOnline = onlineUsers?.length || 0;

  // Build a stable cursor for "load more"
  const lastMessageAt = useMemo(() => {
    if (!msgs || !msgs.length) return undefined;
    return msgs[msgs.length - 1]?.at;
  }, [msgs]);

  return (
    <div className="space-y-4">
      <div>
        <div className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Team Messages</div>
        <div className="text-sm text-slate-600 mt-1">
          Shared team feed. Use <span className="font-semibold">@name</span> to ping someone.
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Online now" subtitle="Active in the last ~90s">
          <div className="flex items-center gap-2 mb-3">
            <Badge tone={countOnline ? "success" : "neutral"}>{countOnline} online</Badge>
          </div>

          {countOnline ? (
            <div className="flex flex-wrap gap-2">
              {onlineNames.map((n) => (
                <Badge key={n} tone="info">
                  {n}
                </Badge>
              ))}
            </div>
          ) : (
            <div className="text-sm text-slate-600">No active users right now.</div>
          )}

          <div className="mt-3 text-xs text-slate-600">
            Presence updates while the app is open.
          </div>
        </Card>

        <div className="lg:col-span-2">
          <Card title="Message board" subtitle="Deployment notes, blockers, and quick status updates">
            <div className="flex flex-col gap-2">
              <Input
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write an update… (ex: @ralph OAuth callback fixed; redeploying now)"
              />

              <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null;
                        setFile(f);
                      }}
                    />
                    <span className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm hover:bg-slate-50">
                      Attach image
                    </span>
                  </label>

                  {file ? (
                    <span className="text-xs text-slate-600 truncate max-w-[220px]">
                      {file.name}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500">Optional</span>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2">
                  <Button variant="secondary" onClick={() => refetch()} disabled={isLoading}>
                    Refresh
                  </Button>
                  <Button
                    disabled={(posting || uploading) || (!body.trim() && !file)}
                    onClick={async () => {
                      const text = body.trim();
                      if (!text && !file) return;

                      let imageId: string | null = null;
                      if (file) {
                        const up = await uploadFile(file).unwrap();
                        imageId = up.id;
                      }

                      await postMsg({ body: text || "(image)", page: "/messages", imageId }).unwrap();
                      setBody("");
                      setFile(null);
                    }}
                  >
                    {uploading ? "Uploading…" : posting ? "Posting…" : "Post"}
                  </Button>
                </div>
              </div>

              {file ? <ImagePreview file={file} onClear={() => setFile(null)} /> : null}
            </div>

            {/* Feed */}
            <div className="mt-4">
              {isLoading ? (
                <div className="text-sm text-slate-600">Loading…</div>
              ) : !msgs?.length ? (
                <EmptyState
                  title="No messages yet"
                  body="Post the first update (deployment notes, incident status, checklist blockers, etc.)."
                />
              ) : (
                <>
                  <ul className="space-y-3">
                    {(msgs as TeamMessage[]).map((m) => (
                      <li key={m.id} className="rounded-2xl border border-slate-200 bg-white p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-sm font-semibold text-slate-900">{m.by}</div>
                          <div className="text-xs text-slate-600">{new Date(m.at).toLocaleString()}</div>
                        </div>

                        <div className="mt-2 text-sm text-slate-800 leading-relaxed">
                          {highlightMentions(m.body)}
                        </div>

                        {m.imageId ? (
                          <img
                            src={`${API_BASE}/uploads/${m.imageId}`}
                            alt="Attachment"
                            className="mt-3 w-full max-h-[420px] object-contain rounded-xl border border-slate-200 bg-white"
                            loading="lazy"
                          />
                        ) : null}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex justify-center">
                    <Button
                      variant="secondary"
                      disabled={!lastMessageAt}
                      onClick={() => setCursor(lastMessageAt)}
                    >
                      Load more
                    </Button>
                  </div>
                </>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
