"use client";
import { AdminShell } from "@/components/admin-shell";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input } from "@/components/ui";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export default function UsersPage() {
  const { t } = useI18n();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const users = useQuery({ queryKey: ["admin-users"], queryFn: () => api<any[]>("/v1/admin/users") });
  const update = useMutation({
    mutationFn: ({id, payload}:{id:string; payload:any}) => api(`/v1/admin/users/${id}`, { method:"PATCH", body: JSON.stringify(payload) }),
    onSuccess: () => { toast.success("OK"); qc.invalidateQueries({queryKey:["admin-users"]}); },
    onError: (e:any)=>toast.error(e.message||"Error")
  });
  const rows = useMemo(()=> (users.data||[]).filter((u:any)=> [u.email,u.name,u.platform_role,u.id].join(" ").toLowerCase().includes(q.toLowerCase())), [users.data,q]);

  return <AdminShell>
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div><h1 className="text-2xl font-semibold">{t("users")}</h1><p className="text-muted">{t("totalUsers")}: {users.data?.length ?? "—"}</p></div>
        <Input placeholder={t("search")} value={q} onChange={e=>setQ(e.target.value)} className="max-w-xs" />
      </div>
      <Card><CardHeader><CardTitle>{t("users")}</CardTitle></CardHeader><CardContent>
        {users.isLoading ? <div className="text-muted">{t("loading")}</div> : users.error ? <div className="text-red-600">{String((users.error as any).message)}</div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-muted"><tr><th className="py-2 pr-3">{t("name")}</th><th className="py-2 pr-3">{t("email")}</th><th className="py-2 pr-3">{t("platformRole")}</th><th className="py-2 pr-3">{t("status")}</th><th className="py-2 pr-3">{t("created")}</th><th className="py-2">{t("actions")}</th></tr></thead>
              <tbody>
                {rows.map((u:any)=>(<tr key={u.id} className="border-t align-top">
                  <td className="py-3 pr-3"><div className="font-medium">{u.name||"—"}</div><div className="text-xs text-muted">{u.id}</div></td>
                  <td className="py-3 pr-3">{u.email}</td>
                  <td className="py-3 pr-3">{u.platform_role ? <Badge tone="purple">{u.platform_role}</Badge> : <span className="text-muted">—</span>}</td>
                  <td className="py-3 pr-3"><Badge tone={u.is_active?"green":"red"}>{u.is_active?t("active"):t("inactive")}</Badge></td>
                  <td className="py-3 pr-3 text-muted">{new Date(u.created_at).toLocaleString()}</td>
                  <td className="py-3 flex gap-2 flex-wrap">
                    <Button size="sm" variant="outline" onClick={()=>update.mutate({id:u.id,payload:{is_active:!u.is_active}})}>{u.is_active?t("suspend"):t("activate")}</Button>
                    <Button size="sm" variant="outline" onClick={()=>update.mutate({id:u.id,payload:{platform_role:u.platform_role==="SUPER_ADMIN"?"":"SUPER_ADMIN"}})}>{u.platform_role==="SUPER_ADMIN"?t("removeAdmin"):t("makeSuperAdmin")}</Button>
                  </td>
                </tr>))}
                {rows.length===0 && <tr><td colSpan={6} className="py-8 text-center text-muted">{t("noData")}</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </CardContent></Card>
    </div>
  </AdminShell>;
}
