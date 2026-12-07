"use client";
import { AdminShell } from "@/components/admin-shell";
import { useI18n, locales } from "@/lib/i18n";
import { apiBase } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, Select } from "@/components/ui";
import { useTheme } from "next-themes";

export default function SettingsPage(){
  const {t, locale, setLocale}=useI18n(); const {theme,setTheme}=useTheme();
  return <AdminShell><div className="space-y-4"><h1 className="text-2xl font-semibold">{t("settings")}</h1>
    <Card><CardHeader><CardTitle>{t("settings")}</CardTitle></CardHeader><CardContent className="space-y-4 max-w-xl">
      <div><div className="text-sm text-muted mb-1">{t("language")}</div><Select value={locale} onChange={e=>setLocale(e.target.value as any)} className="w-full">{locales.map(l=><option key={l.value} value={l.value}>{l.label}</option>)}</Select></div>
      <div><div className="text-sm text-muted mb-1">{t("theme")}</div><Select value={theme||"system"} onChange={e=>setTheme(e.target.value)} className="w-full"><option value="system">{t("system")}</option><option value="light">{t("light")}</option><option value="dark">{t("dark")}</option></Select></div>
      <div className="rounded-xl border p-4"><div className="text-sm text-muted">{t("apiBase")}</div><div className="font-mono text-sm mt-2 break-all">{apiBase()}</div></div>
      <div className="rounded-xl border p-4 text-sm text-muted">{t("mfaNote")}</div>
    </CardContent></Card>
  </div></AdminShell>;
}
