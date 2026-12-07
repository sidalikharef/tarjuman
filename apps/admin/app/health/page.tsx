"use client";
import { AdminShell } from "@/components/admin-shell";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";

export default function HealthPage(){
  const {t}=useI18n();
  const h=useQuery({queryKey:["admin-health"], queryFn:()=>api<any>("/v1/admin/health"), refetchInterval:10000});
  return <AdminShell><div className="space-y-4"><h1 className="text-2xl font-semibold">{t("health")}</h1>
  <Card><CardHeader><CardTitle>{t("health")}</CardTitle></CardHeader><CardContent>
    {h.isLoading?<div className="text-muted">{t("loading")}</div>:h.error?<div className="text-red-600">{String((h.error as any).message)}</div>:
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 text-sm">
      {[
        [t("api"), h.data?.api], [t("database"), h.data?.database], [t("redis"), h.data?.redis]
      ].map(([label,ok]:any)=>(<div key={label} className="flex items-center justify-between rounded-xl border p-4"><span>{label}</span><Badge tone={ok?"green":"red"}>{ok?t("healthOk"):t("healthBad")}</Badge></div>))}
      <div className="rounded-xl border p-4"><div className="text-muted">{t("version")}</div><div className="font-medium mt-1">{h.data?.version}</div></div>
      <div className="rounded-xl border p-4"><div className="text-muted">{t("env")}</div><div className="font-medium mt-1">{h.data?.env}</div></div>
      <div className="rounded-xl border p-4"><div className="text-muted">Redis error</div><div className="font-medium mt-1 break-words">{h.data?.redis_error||"—"}</div></div>
    </div>}
  </CardContent></Card></div></AdminShell>;
}
