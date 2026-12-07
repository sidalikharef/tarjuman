"use client";
import { AdminShell } from "@/components/admin-shell";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";

export default function AiModelsPage(){
  const {t}=useI18n(); const q=useQuery({queryKey:["admin-ai-models"], queryFn:()=>api<any[]>("/v1/admin/ai-models")});
  return <AdminShell><div className="space-y-4"><h1 className="text-2xl font-semibold">{t("aiModels")}</h1>
  <Card><CardHeader><CardTitle>{t("aiModels")}</CardTitle></CardHeader><CardContent>{q.isLoading?<div className="text-muted">{t("loading")}</div>:
  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{(q.data||[]).map((m:any)=>(<div key={m.id} className="rounded-xl border p-4"><div className="flex items-center justify-between gap-3"><div className="font-medium">{m.name||m.id}</div><Badge tone="purple">{m.kind||"model"}</Badge></div><div className="text-xs text-muted mt-2 font-mono break-all">{m.id}</div><div className="text-sm mt-3">{m.provider||"local"}</div></div>))}
  {(!q.data||q.data.length===0) && <div className="text-muted">{t("noData")}</div>}</div>}</CardContent></Card></div></AdminShell>;
}
