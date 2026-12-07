"use client";
import { AdminShell } from "@/components/admin-shell";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { Badge, Card, CardContent, CardHeader, CardTitle, Input } from "@/components/ui";
import { useMemo, useState } from "react";

export default function JobsPage(){
  const {t}=useI18n(); const [q,setQ]=useState("");
  const jobs=useQuery({queryKey:["admin-jobs"], queryFn:()=>api<any[]>("/v1/admin/jobs"), refetchInterval:10000});
  const rows=useMemo(()=> (jobs.data||[]).filter((j:any)=>[j.id,j.kind,j.status,j.meeting_id,j.error].join(" ").toLowerCase().includes(q.toLowerCase())),[jobs.data,q]);
  const tone=(s:string)=> s==="completed"?"green":s==="failed"?"red":s==="processing"?"purple":"amber";
  return <AdminShell><div className="space-y-4"><div className="flex items-end justify-between gap-4 flex-wrap"><h1 className="text-2xl font-semibold">{t("jobs")}</h1><Input placeholder={t("search")} value={q} onChange={e=>setQ(e.target.value)} className="max-w-xs"/></div>
  <Card><CardHeader><CardTitle>{t("jobs")}</CardTitle></CardHeader><CardContent>{jobs.isLoading?<div className="text-muted">{t("loading")}</div>:jobs.error?<div className="text-red-600">{String((jobs.error as any).message)}</div>:
  <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-muted"><tr><th className="py-2 pr-3">ID</th><th className="py-2 pr-3">{t("status")}</th><th className="py-2 pr-3">Kind</th><th className="py-2 pr-3">Progress</th><th className="py-2 pr-3">{t("workspace")}</th><th className="py-2 pr-3">{t("created")}</th><th className="py-2">Error</th></tr></thead>
  <tbody>{rows.map((j:any)=>(<tr key={j.id} className="border-t align-top"><td className="py-3 pr-3 font-mono text-xs">{j.id}</td><td className="py-3 pr-3"><Badge tone={tone(j.status) as any}>{j.status}</Badge></td><td className="py-3 pr-3">{j.kind}</td><td className="py-3 pr-3">{j.progress}%</td><td className="py-3 pr-3 font-mono text-xs">{j.workspace_id}</td><td className="py-3 pr-3 text-muted">{new Date(j.created_at).toLocaleString()}</td><td className="py-3 text-red-600 text-xs max-w-md truncate">{j.error||""}</td></tr>))}
  {rows.length===0 && <tr><td colSpan={7} className="py-8 text-center text-muted">{t("noData")}</td></tr>}</tbody></table></div>}</CardContent></Card></div></AdminShell>;
}
