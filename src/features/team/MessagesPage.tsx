import { useEffect, useMemo, useRef, useState } from "react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import Badge from "../../components/ui/Badge";
import Input from "../../components/ui/Input";
import { useLocation } from "react-router-dom";
import {
  useGetOnlineUsersQuery,
  useLazyGetMessagesPageQuery,
  useSendMessageMutation,
  type TeamMessage,
  type OnlineUser,
} from "./teamApi";
import { useUploadFileMutation } from "../uploads/uploadsApi";
import { useAppSelector } from "../../app/hooks";
import { selectAuth } from "../auth/authSlice";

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

function messageTimestamp(m: TeamMessage): string | undefined {
  const ts = (m as any).createdAt ?? (m as any).created_at ?? (m as any).at ?? undefined;
  return typeof ts === "string" ? ts : undefined;
}

/**
 * Fetch an auth-protected upload and expose a blob URL for rendering.
 * (We can't use <img src="..."> directly because it can't attach Authorization headers.)
 */
function useAuthedImageUrl(imageId: string | null | undefined) {
  const token = useAppSelector(selectAuth).accessToken;
  const [url, setUrl] = useState<string>("");
  const [err, setErr] = useState<string>("");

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

  return { url, err };
}

function ImageLightbox({
  open,
  imageUrl,
  onClose,
}: {
  open: boolean;
  imageUrl: string;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 p-4 flex items-center justify-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div className="max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-end mb-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white/90 hover:bg-white px-3 py-2 text-sm font-medium text-slate-800"
          >
            Close
          </button>
        </div>

        <div className="rounded-2xl overflow-hidden bg-white">
          <img src={imageUrl} alt="Attachment" className="w-full max-h-[85vh] object-contain" />
        </div>
      </div>
    </div>
  );
}

function MessageImage({
  imageId,
  onOpen,
}: {
  imageId: string;
  onOpen: (url: string) => void;
}) {
  const { url, err } = useAuthedImageUrl(imageId);

  if (err) return null;

  if (!url) {
    return <div className="mt-3 text-xs text-slate-500">Loading image…</div>;
  }

  return (
    <button
      type="button"
      className="mt-3 block w-full"
      onClick={() => onOpen(url)}
      title="Click to expand"
    >
      <img
        src={url}
        alt="Attachment thumbnail"
        className="w-full h-40 sm:h-44 object-cover rounded-xl border border-slate-200 bg-white"
        loading="lazy"
      />
      <div className="mt-1 text-[11px] text-slate-500 text-left">Tap to expand</div>
    </button>
  );
}

export default function MessagesPage() {
  const location = useLocation();

  const { data: onlineUsers } = useGetOnlineUsersQuery();
  const [trigger, { data: page, isFetching }] = useLazyGetMessagesPageQuery();
  const [sendMessage, { isLoading: sending }] = useSendMessageMutation();
  const [uploadFile, { isLoading: uploading }] = useUploadFileMutation();

  const [items, setItems] = useState<TeamMessage[]>([]);
  const [next, setNext] = useState<null | { before: string; beforeId: string }>(null);
  const [hasMore, setHasMore] = useState(true);

  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const preview = useObjectUrl(file);

  const [lightboxUrl, setLightboxUrl] = useState<string>("");

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // initial load
    trigger({ limit: 30 }, false);
  }, [trigger]);

  useEffect(() => {
    if (!page) return;
    setItems((prev) => {
      const seen = new Set(prev.map((m) => m.id));
      const merged = [...prev];
      for (const m of page.items || []) if (!seen.has(m.id)) merged.push(m);
      return merged;
    });
    setHasMore(!!page.hasMore);
    setNext(page.next ?? null);
  }, [page]);

  const onlineNames = useMemo(() => {
    const list = (onlineUsers || []) as OnlineUser[];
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
    if (scrollRef.current) scrollRef.current.scrollTop = 0;

    // Force a fetch for the newest page (do NOT prefer cache)
    await trigger({ limit: 30 }, false);
  }

  async function loadMore() {
    if (!hasMore || !next || isFetching) return;
    await trigger({ limit: 30, before: next.before, beforeId: next.beforeId }, false);
  }

  function onScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 140;
    if (nearBottom) loadMore();
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Team Messages</div>
        <div className="text-sm text-slate-600 mt-1">
          Message board with infinite scroll. Use <span className="font-semibold">@name</span> to ping someone.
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
        </Card>

        <div className="lg:col-span-2">
          <Card title="Message board" subtitle="Deployment notes, blockers, and quick status updates">
            <div className="space-y-3">
              <Input
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write an update… (ex: @ralph OAuth callback fixed; redeploying now)"
              />

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                    />
                    <span className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm hover:bg-slate-50">
                      Attach image
                    </span>
                  </label>
                  {file ? (
                    <span className="text-xs text-slate-600 truncate max-w-[220px]">{file.name}</span>
                  ) : (
                    <span className="text-xs text-slate-500">Optional</span>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2">
                  
                  <Button
                    disabled={sending || uploading || (!body.trim() && !file)}
                    onClick={async () => {
                      const trimmed = body.trim();
                      if (!trimmed && !file) return;

                      let imageId: string | null = null;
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
                    }}
                  >
                    {uploading ? "Uploading…" : sending ? "Posting…" : "Post"}
                  </Button>
                </div>
              </div>

              {preview ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs text-slate-600 truncate">
                      Attached: <span className="font-medium text-slate-900">{file?.name}</span>
                    </div>
                    <button
                      type="button"
                      className="text-xs font-medium text-slate-700 hover:text-slate-900"
                      onClick={() => setFile(null)}
                    >
                      Remove
                    </button>
                  </div>
                  <img
                    src={preview}
                    alt="Selected"
                    className="mt-2 w-full max-h-72 object-contain rounded-xl border border-slate-200 bg-white"
                  />
                </div>
              ) : null}

              <div
                ref={scrollRef}
                onScroll={onScroll}
                className="rounded-2xl border border-slate-200 bg-white p-3 h-[520px] overflow-auto"
              >
                {!items.length && isFetching ? (
                  <div className="text-sm text-slate-600">Loading…</div>
                ) : !items.length ? (
                  <EmptyState
                    title="No messages yet"
                    body="Post the first update (deployment notes, incident status, checklist blockers, etc.)."
                  />
                ) : (
                  <ul className="space-y-3">
                    {items.map((m) => {
                      const ts = messageTimestamp(m);
                      return (
                        <li key={m.id} className="rounded-2xl border border-slate-200 bg-white p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="text-sm font-semibold text-slate-900">{m.by}</div>
                            <div className="text-xs text-slate-600">{ts ? new Date(ts).toLocaleString() : ""}</div>
                          </div>

                          <div className="mt-2 text-sm text-slate-800 leading-relaxed">{highlightMentions(m.body)}</div>

                          {m.imageId ? (
                            <MessageImage imageId={m.imageId} onOpen={(url) => setLightboxUrl(url)} />
                          ) : null}
                        </li>
                      );
                    })}

                    {isFetching ? (
                      <li className="text-center text-xs text-slate-600 py-2">Loading…</li>
                    ) : hasMore ? (
                      <li className="text-center py-2">
                        <Button variant="secondary" onClick={loadMore}>
                          Load more
                        </Button>
                      </li>
                    ) : (
                      <li className="text-center text-xs text-slate-500 py-2">End of feed</li>
                    )}
                  </ul>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>

      <ImageLightbox open={!!lightboxUrl} imageUrl={lightboxUrl} onClose={() => setLightboxUrl("")} />
    </div>
  );
}
