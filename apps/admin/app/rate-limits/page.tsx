"use client";
import { AdminShell } from "@/components/admin-shell";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";

export default function RateLimitsPage(){
  const {t}=useI18n(); const q=useQuery({queryKey:["admin-rate-limits"], queryFn:()=>api<any>("/v1/admin/rate-limits")});
  const items = q.data ? [
    [t("rateLimits"), `${q.data.rate_limit_per_minute}/min`],
    ["Max upload", `${Math.round(q.data.max_upload_bytes/1024/1024)} MB`],
    ["Max active jobs/workspace", q.data.max_active_jobs_per_workspace],
    ["Request timeout", `${q.data.request_timeout_seconds}s`],
    ["Job time limit", `${q.data.job_time_limit_seconds}s`],
  ] : [];
  return <AdminShell><div className="space-y-4"><h1 className="text-2xl font-semibold">{t("rateLimits")}</h1>
  <Card><CardHeader><CardTitle>{t("rateLimits")}</CardTitle></CardHeader><CardContent>{q.isLoading?<div className="text-muted">{t("loading")}</div>:
  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{items.map(([k,v]:any)=>(<div key={k} className="rounded-xl border p-4"><div className="text-sm text-muted">{k}</div><div className="text-2xl font-semibold mt-2">{String(v)}</div></div>))}</div>}</CardContent></Card></div></AdminShell>;
}
