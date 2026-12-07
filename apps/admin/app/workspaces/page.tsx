"use client";
import { AdminShell } from "@/components/admin-shell";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, Input } from "@/components/ui";
import { useMemo, useState } from "react";

export default function WorkspacesPage() {
  const { t } = useI18n();
  const [q,setQ]=useState("");
  const ws = useQuery({ queryKey:["admin-workspaces"], queryFn:()=>api<any[]>("/v1/admin/workspaces") });
  const rows = useMemo(()=> (ws.data||[]).filter((w:any)=>[w.name,w.slug,w.id].join(" ").toLowerCase().includes(q.toLowerCase())),[ws.data,q]);
  return <AdminShell>
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-4 flex-wrap"><div><h1 className="text-2xl font-semibold">{t("workspaces")}</h1></div><Input placeholder={t("search")} value={q} onChange={e=>setQ(e.target.value)} className="max-w-xs"/></div>
      <Card><CardHeader><CardTitle>{t("workspaces")}</CardTitle></CardHeader><CardContent>
        {ws.isLoading? <div className="text-muted">{t("loading")}</div> : ws.error? <div className="text-red-600">{String((ws.error as any).message)}</div> : (
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-muted"><tr><th className="py-2 pr-3">{t("name")}</th><th className="py-2 pr-3">Slug</th><th className="py-2 pr-3">{t("users")}</th><th className="py-2 pr-3">{t("meetings")}</th><th className="py-2">{t("created")}</th></tr></thead>
          <tbody>{rows.map((w:any)=>(<tr key={w.id} className="border-t"><td className="py-3 pr-3"><div className="font-medium">{w.name}</div><div className="text-xs text-muted">{w.id}</div></td><td className="py-3 pr-3">{w.slug}</td><td className="py-3 pr-3">{w.members}</td><td className="py-3 pr-3">{w.meetings}</td><td className="py-3 text-muted">{new Date(w.created_at).toLocaleString()}</td></tr>))}
          {rows.length===0 && <tr><td colSpan={5} className="py-8 text-center text-muted">{t("noData")}</td></tr>}</tbody></table></div>
        )}
      </CardContent></Card>
    </div>
  </AdminShell>;
}
