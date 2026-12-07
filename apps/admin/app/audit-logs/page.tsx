"use client";
import { AdminShell } from "@/components/admin-shell";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, Input } from "@/components/ui";
import { useMemo, useState } from "react";

export default function AuditPage(){
  const {t}=useI18n(); const [q,setQ]=useState("");
  const rowsQ=useQuery({queryKey:["admin-audit"], queryFn:()=>api<any[]>("/v1/admin/audit-events?limit=200")});
  const rows=useMemo(()=> (rowsQ.data||[]).filter((r:any)=>[r.event_type,r.user_id,r.workspace_id,JSON.stringify(r.detail)].join(" ").toLowerCase().includes(q.toLowerCase())),[rowsQ.data,q]);
  return <AdminShell><div className="space-y-4"><div className="flex items-end justify-between gap-4 flex-wrap"><h1 className="text-2xl font-semibold">{t("auditLogs")}</h1><Input placeholder={t("search")} value={q} onChange={e=>setQ(e.target.value)} className="max-w-xs"/></div>
  <Card><CardHeader><CardTitle>{t("auditLogs")}</CardTitle></CardHeader><CardContent>{rowsQ.isLoading?<div className="text-muted">{t("loading")}</div>:
  <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-muted"><tr><th className="py-2 pr-3">Event</th><th className="py-2 pr-3">User</th><th className="py-2 pr-3">{t("workspace")}</th><th className="py-2 pr-3">Detail</th><th className="py-2">{t("created")}</th></tr></thead>
  <tbody>{rows.map((r:any)=>(<tr key={r.id} className="border-t align-top"><td className="py-3 pr-3 font-medium">{r.event_type}</td><td className="py-3 pr-3 font-mono text-xs">{r.user_id||"—"}</td><td className="py-3 pr-3 font-mono text-xs">{r.workspace_id||"—"}</td><td className="py-3 pr-3 text-xs text-muted max-w-md truncate">{JSON.stringify(r.detail||{})}</td><td className="py-3 text-muted">{new Date(r.created_at).toLocaleString()}</td></tr>))}
  {rows.length===0 && <tr><td colSpan={5} className="py-8 text-center text-muted">{t("noData")}</td></tr>}</tbody></table></div>}</CardContent></Card></div></AdminShell>;
}
