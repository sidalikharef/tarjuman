"use client";
import { AdminShell } from "@/components/admin-shell";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { toast } from "sonner";

export default function AdminsPage(){
  const {t}=useI18n(); const qc=useQueryClient();
  const users=useQuery({queryKey:["admin-users"], queryFn:()=>api<any[]>("/v1/admin/users")});
  const update = useMutation({mutationFn:({id,payload}:{id:string;payload:any})=>api(`/v1/admin/users/${id}`,{method:"PATCH",body:JSON.stringify(payload)}), onSuccess:()=>{toast.success("OK"); qc.invalidateQueries({queryKey:["admin-users"]});}, onError:(e:any)=>toast.error(e.message)});
  const rows=(users.data||[]).filter((u:any)=>u.platform_role);
  return <AdminShell><div className="space-y-4"><h1 className="text-2xl font-semibold">{t("administrators")}</h1>
    <Card><CardHeader><CardTitle>{t("administrators")}</CardTitle></CardHeader><CardContent>
      {users.isLoading?<div className="text-muted">{t("loading")}</div>:<div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-muted"><tr><th className="py-2 pr-3">{t("name")}</th><th className="py-2 pr-3">{t("email")}</th><th className="py-2 pr-3">{t("role")}</th><th className="py-2">{t("actions")}</th></tr></thead>
      <tbody>{rows.map((u:any)=>(<tr key={u.id} className="border-t"><td className="py-3 pr-3">{u.name||"—"}</td><td className="py-3 pr-3">{u.email}</td><td className="py-3 pr-3"><Badge tone="purple">{u.platform_role}</Badge></td><td className="py-3"><Button size="sm" variant="outline" onClick={()=>update.mutate({id:u.id,payload:{platform_role:""}})}>{t("removeAdmin")}</Button></td></tr>))}
      {rows.length===0 && <tr><td colSpan={4} className="py-8 text-center text-muted">{t("noData")}</td></tr>}</tbody></table></div>}
    </CardContent></Card></div></AdminShell>;
}
