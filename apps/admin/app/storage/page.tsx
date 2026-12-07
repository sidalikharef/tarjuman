"use client";
import { AdminShell } from "@/components/admin-shell";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";

export default function StoragePage(){
  const {t}=useI18n(); const q=useQuery({queryKey:["admin-storage"], queryFn:()=>api<any>("/v1/admin/storage")});
  const mb = q.data ? (q.data.bytes/1024/1024) : 0;
  return <AdminShell><div className="space-y-4"><h1 className="text-2xl font-semibold">{t("storage")}</h1>
  <Card><CardHeader><CardTitle>{t("storage")}</CardTitle></CardHeader><CardContent>{q.isLoading?<div className="text-muted">{t("loading")}</div>:
  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
    <div className="rounded-xl border p-4"><div className="text-sm text-muted">Bucket</div><div className="font-medium mt-2 break-all">{q.data?.bucket}</div></div>
    <div className="rounded-xl border p-4"><div className="text-sm text-muted">Endpoint</div><div className="font-medium mt-2 break-all">{q.data?.endpoint}</div></div>
    <div className="rounded-xl border p-4"><div className="text-sm text-muted">{t("recordings")}</div><div className="text-2xl font-semibold mt-2">{q.data?.recordings}</div></div>
    <div className="rounded-xl border p-4"><div className="text-sm text-muted">{t("bytes")}</div><div className="text-2xl font-semibold mt-2">{mb.toFixed(2)} MB</div></div>
  </div>}</CardContent></Card></div></AdminShell>;
}
