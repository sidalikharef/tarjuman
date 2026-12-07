"use client";
import { AdminShell } from "@/components/admin-shell";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, Badge } from "@/components/ui";

function Stat({label,value}:{label:string;value:any}) {
  return <Card><CardContent className="p-5"><div className="text-sm text-muted">{label}</div><div className="mt-2 text-3xl font-semibold">{value ?? "—"}</div></CardContent></Card>;
}

export default function DashboardPage() {
  const { t } = useI18n();
  const stats = useQuery({ queryKey: ["admin-stats"], queryFn: () => api<any>("/v1/admin/stats") });
  const health = useQuery({ queryKey: ["admin-health"], queryFn: () => api<any>("/v1/admin/health") });
  const jobs = useQuery({ queryKey: ["admin-jobs"], queryFn: () => api<any[]>("/v1/admin/jobs") });
  const audit = useQuery({ queryKey: ["admin-audit"], queryFn: () => api<any[]>("/v1/admin/audit-events?limit=10") });

  return <AdminShell>
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold">{t("dashboard")}</h1><p className="text-muted">{t("overview")}</p></div>
      {stats.isLoading ? <div className="text-muted">{t("loading")}</div> : stats.error ? <div className="text-red-600">{String((stats.error as any).message||stats.error)}</div> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label={t("totalUsers")} value={stats.data?.users} />
          <Stat label={t("totalWorkspaces")} value={stats.data?.workspaces} />
          <Stat label={t("meetings")} value={stats.data?.meetings} />
          <Stat label={t("recordings")} value={stats.data?.recordings} />
          <Stat label={t("jobsTotal")} value={stats.data?.jobs} />
          <Stat label={t("queued")} value={stats.data?.jobs_queued} />
          <Stat label={t("processing")} value={stats.data?.jobs_processing} />
          <Stat label={t("failed")} value={stats.data?.jobs_failed} />
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>{t("health")}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {health.isLoading ? <div className="text-muted">{t("loading")}</div> : health.error ? <div className="text-red-600">{String((health.error as any).message||health.error)}</div> : (
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center justify-between rounded-xl border p-3"><span>{t("api")}</span><Badge tone={health.data?.api?"green":"red"}>{health.data?.api?t("healthOk"):t("healthBad")}</Badge></div>
                <div className="flex items-center justify-between rounded-xl border p-3"><span>{t("database")}</span><Badge tone={health.data?.database?"green":"red"}>{health.data?.database?t("healthOk"):t("healthBad")}</Badge></div>
                <div className="flex items-center justify-between rounded-xl border p-3"><span>{t("redis")}</span><Badge tone={health.data?.redis?"green":"amber"}>{health.data?.redis?t("healthOk"):t("healthBad")}</Badge></div>
                <div className="flex items-center justify-between rounded-xl border p-3"><span>{t("version")}</span><span className="font-medium">{health.data?.version}</span></div>
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>{t("recentJobs")}</CardTitle></CardHeader>
          <CardContent>
            {jobs.isLoading ? <div className="text-muted">{t("loading")}</div> : (
              <div className="space-y-2">
                {(jobs.data||[]).slice(0,6).map((j:any)=>(<div key={j.id} className="flex items-center justify-between gap-3 rounded-xl border p-3 text-sm">
                  <div className="min-w-0"><div className="font-medium truncate">{j.kind}</div><div className="text-muted truncate">{j.id}</div></div>
                  <Badge tone={j.status==="completed"?"green":j.status==="failed"?"red":j.status==="processing"?"purple":"amber"}>{j.status}</Badge>
                </div>))}
                {(!jobs.data || jobs.data.length===0) && <div className="text-muted text-sm">{t("noData")}</div>}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>{t("recentAudit")}</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {(audit.data||[]).map((e:any)=>(<div key={e.id} className="flex items-center justify-between gap-3 rounded-xl border p-3 text-sm">
              <div><div className="font-medium">{e.event_type}</div><div className="text-muted">{e.user_id || "—"}</div></div>
              <div className="text-muted">{new Date(e.created_at).toLocaleString()}</div>
            </div>))}
            {(!audit.data || audit.data.length===0) && <div className="text-muted text-sm">{t("noData")}</div>}
          </div>
        </CardContent>
      </Card>
    </div>
  </AdminShell>;
}
