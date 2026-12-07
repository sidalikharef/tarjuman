"use client";
import { AdminShell } from "@/components/admin-shell";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input } from "@/components/ui";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export default function ApiKeysPage(){
  const {t}=useI18n(); const qc=useQueryClient(); const [q,setQ]=useState("");
  const keys=useQuery({queryKey:["admin-api-keys"], queryFn:()=>api<any[]>("/v1/admin/api-keys")});
  const revoke=useMutation({mutationFn:(id:string)=>api(`/v1/admin/api-keys/${id}/revoke`,{method:"POST"}), onSuccess:()=>{toast.success("OK"); qc.invalidateQueries({queryKey:["admin-api-keys"]});}, onError:(e:any)=>toast.error(e.message)});
  const rows=useMemo(()=> (keys.data||[]).filter((k:any)=>[k.id,k.name,k.workspace_id,k.scopes].join(" ").toLowerCase().includes(q.toLowerCase())),[keys.data,q]);
  return <AdminShell><div className="space-y-4"><div className="flex items-end justify-between gap-4 flex-wrap"><h1 className="text-2xl font-semibold">{t("apiKeys")}</h1><Input placeholder={t("search")} value={q} onChange={e=>setQ(e.target.value)} className="max-w-xs"/></div>
  <Card><CardHeader><CardTitle>{t("apiKeys")}</CardTitle></CardHeader><CardContent>{keys.isLoading?<div className="text-muted">{t("loading")}</div>:
  <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-muted"><tr><th className="py-2 pr-3">{t("name")}</th><th className="py-2 pr-3">{t("workspace")}</th><th className="py-2 pr-3">{t("status")}</th><th className="py-2 pr-3">{t("lastUsed")}</th><th className="py-2">{t("actions")}</th></tr></thead>
  <tbody>{rows.map((k:any)=>(<tr key={k.id} className="border-t"><td className="py-3 pr-3"><div className="font-medium">{k.name}</div><div className="text-xs text-muted font-mono">{k.id}</div></td><td className="py-3 pr-3 font-mono text-xs">{k.workspace_id}</td><td className="py-3 pr-3"><Badge tone={k.active?"green":"red"}>{k.active?t("active"):t("inactive")}</Badge></td><td className="py-3 pr-3 text-muted">{k.last_used_at?new Date(k.last_used_at).toLocaleString():"—"}</td><td className="py-3">{k.active && <Button size="sm" variant="outline" onClick={()=>revoke.mutate(k.id)}>{t("revoke")}</Button>}</td></tr>))}
  {rows.length===0 && <tr><td colSpan={5} className="py-8 text-center text-muted">{t("noData")}</td></tr>}</tbody></table></div>}</CardContent></Card></div></AdminShell>;
}
