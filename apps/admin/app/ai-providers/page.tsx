"use client";
import { AdminShell } from "@/components/admin-shell";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";

export default function AiProvidersPage(){
  const {t}=useI18n(); const q=useQuery({queryKey:["admin-ai-providers"], queryFn:()=>api<any[]>("/v1/admin/ai-providers")});
  return <AdminShell><div className="space-y-4"><h1 className="text-2xl font-semibold">{t("aiProviders")}</h1>
  <Card><CardHeader><CardTitle>{t("aiProviders")}</CardTitle></CardHeader><CardContent>{q.isLoading?<div className="text-muted">{t("loading")}</div>:
  <div className="space-y-3">{(q.data||[]).map((p:any)=>(<div key={p.id} className="rounded-xl border p-4 flex items-start justify-between gap-4"><div><div className="font-medium">{p.name}</div><div className="text-sm text-muted mt-1">{p.notes}</div><div className="text-xs text-muted mt-2 font-mono">{p.id} • {p.kind} • {p.config_source}</div></div><Badge tone={p.enabled?"green":"red"}>{p.enabled?t("enabled"):t("disabled")}</Badge></div>))}
  </div>}</CardContent></Card></div></AdminShell>;
}
