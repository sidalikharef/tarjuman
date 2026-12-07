"use client";
import { AdminShell } from "@/components/admin-shell";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { Badge, Card, CardContent, CardHeader, CardTitle, Input } from "@/components/ui";
import { useMemo, useState } from "react";

export default function ApiUsagePage(){
  const {t}=useI18n(); const [q,setQ]=useState("");
  const rowsQ=useQuery({queryKey:["admin-api-usage"], queryFn:()=>api<any[]>("/v1/admin/api-usage?limit=200"), refetchInterval:15000});
  const rows=useMemo(()=> (rowsQ.data||[]).filter((r:any)=>[r.path,r.method,r.status_code,r.workspace_id].join(" ").toLowerCase().includes(q.toLowerCase())),[rowsQ.data,q]);
  return <AdminShell><div className="space-y-4"><div className="flex items-end justify-between gap-4 flex-wrap"><h1 className="text-2xl font-semibold">{t("apiUsage")}</h1><Input placeholder={t("search")} value={q} onChange={e=>setQ(e.target.value)} className="max-w-xs"/></div>
  <Card><CardHeader><CardTitle>{t("apiUsage")}</CardTitle></CardHeader><CardContent>{rowsQ.isLoading?<div className="text-muted">{t("loading")}</div>:
  <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-muted"><tr><th className="py-2 pr-3">{t("method")}</th><th className="py-2 pr-3">{t("path")}</th><th className="py-2 pr-3">{t("code")}</th><th className="py-2 pr-3">{t("duration")}</th><th className="py-2">{t("created")}</th></tr></thead>
  <tbody>{rows.map((r:any)=>(<tr key={r.id} className="border-t"><td className="py-3 pr-3 font-mono text-xs">{r.method}</td><td className="py-3 pr-3 font-mono text-xs">{r.path}</td><td className="py-3 pr-3"><Badge tone={r.status_code<400?"green":r.status_code<500?"amber":"red"}>{r.status_code}</Badge></td><td className="py-3 pr-3">{Math.round(r.duration_ms)} ms</td><td className="py-3 text-muted">{new Date(r.created_at).toLocaleString()}</td></tr>))}
  {rows.length===0 && <tr><td colSpan={5} className="py-8 text-center text-muted">{t("noData")}</td></tr>}</tbody></table></div>}</CardContent></Card></div></AdminShell>;
}
