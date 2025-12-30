import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import MiniBarChart from "../../components/ui/MiniBarChart";
import { useGetChecklistsQuery } from "../checklists/checklistsApi";
import { useGetIncidentsQuery } from "../incidents/incidentsApi";
import { useGetOnlineUsersQuery } from "../messages/messagesApi";

function pct(done: number, total: number) {
  if (!total) return 0;
  return Math.round((done / total) * 100);
}

const isClosed = (status?: string) => status === "resolved";
const isOpen = (status?: string) => !isClosed(status);

export default function DashboardPage() {
  const { data: checklists } = useGetChecklistsQuery();
  const { data: incidents } = useGetIncidentsQuery();
  const { data: onlineUsers } = useGetOnlineUsersQuery(undefined, { pollingInterval: 30000 });

  const allIncidents = incidents || [];
  const open = allIncidents.filter((i) => isOpen(i.status)).length;
  const closed = allIncidents.filter((i) => isClosed(i.status)).length;

  const totalSteps = (checklists || []).reduce((sum, c) => sum + c.steps.length, 0);
  const doneSteps = (checklists || []).reduce((sum, c) => sum + c.steps.filter((s) => s.done).length, 0);
  const completion = pct(doneSteps, totalSteps);

  const sevCounts = [1, 2, 3, 4].map((s) => ({
    label: `Sev ${s}`,
    value: allIncidents.filter((i) => Number(i.severity) === s && isOpen(i.status)).length,
  }));

  return (
    <div className="space-y-6">
      <div>
        <div className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Dashboard</div>
        <div className="text-sm text-slate-600 mt-1">
          A quick pulse on readiness, open risk, and where to focus next.
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card title="Checklist Completion" subtitle="Across all checklists">
          <div className="flex items-center justify-between">
            <div className="text-3xl font-semibold text-slate-900">{completion}%</div>
            <Badge tone={completion >= 85 ? "success" : completion >= 60 ? "warning" : "danger"}>
              {doneSteps}/{totalSteps} done
            </Badge>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div className="h-2 rounded-full bg-slate-900 transition-all duration-500" style={{ width: `${completion}%` }} />
          </div>
          <div className="mt-2 text-xs text-slate-600">Aim for 85%+ before on-site validation.</div>
        </Card>

        <Card title="Incident Risk" subtitle="Current open vs closed">
          <div className="flex items-center gap-2">
            <Badge tone={open === 0 ? "success" : "danger"}>Open: {open}</Badge>
            <Badge tone="neutral">Closed: {closed}</Badge>
          </div>
          <div className="mt-4">
            <MiniBarChart items={[{ label: "Open", value: open }, { label: "Closed", value: closed }]} />
          </div>
        </Card>

        <Card title="Open Severity" subtitle="Only non-resolved incidents">
          <MiniBarChart items={sevCounts} max={Math.max(1, ...sevCounts.map((s) => s.value))} />
          <div className="mt-2 text-xs text-slate-600">Triage Sev 1/2 first; keep a crisp timeline.</div>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Users Online" subtitle="Active in the last ~90 seconds">
          {onlineUsers?.length ? (
            <div className="flex flex-wrap gap-2">
              {onlineUsers.map((u) => (
                <Badge key={u.userSub} tone="info">
                  {u.displayName || u.email || u.userSub}
                </Badge>
              ))}
            </div>
          ) : (
            <div className="text-sm text-slate-600">No active users right now.</div>
          )}
          <div className="mt-2 text-xs text-slate-600">Presence updates while the app is open.</div>
        </Card>

        <Card title="Next steps" subtitle="A launch-team flow that reads well in interviews">
          <ol className="text-sm text-slate-700 space-y-2 list-decimal pl-5">
            <li>Scan open incidents, confirm owner, and update the timeline.</li>
            <li>Complete remaining checklist steps; validate on-site UI and auth.</li>
            <li>Resolve incidents only after monitoring shows stability.</li>
          </ol>
        </Card>
      </div>
    </div>
  );
}
