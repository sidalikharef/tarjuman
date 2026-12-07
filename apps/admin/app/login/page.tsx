"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, setSession } from "@/lib/api";
import { useI18n, locales } from "@/lib/i18n";
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Select } from "@/components/ui";
import { useTheme } from "next-themes";

export default function LoginPage() {
  const { t, locale, setLocale } = useI18n();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const res = await api<any>("/v1/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      setSession({ access_token: res.access_token, refresh_token: res.refresh_token, user_id: res.user_id, workspace_id: res.workspace_id });
      // verify admin access
      await api<any>("/v1/admin/stats");
      router.replace("/dashboard");
    } catch (err: any) {
      setSession(null);
      setError(err?.message || t("error"));
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top,_rgba(124,58,237,0.18),_transparent_45%),linear-gradient(to_bottom,_var(--bg),_var(--bg))]">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-bold">T</div>
            <div><div className="text-xl font-semibold">{t("appName")}</div><div className="text-sm text-muted">{t("welcome")}</div></div>
          </div>
        </div>
        <Card>
          <CardHeader><CardTitle>{t("signIn")}</CardTitle><p className="text-sm text-muted">{t("signInHint")}</p></CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1"><label className="text-sm">{t("email")}</label><Input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
              <div className="space-y-1"><label className="text-sm">{t("password")}</label><Input type="password" value={password} onChange={e=>setPassword(e.target.value)} required /></div>
              {error && <div className="text-sm text-red-600">{error}</div>}
              <Button type="submit" className="w-full" disabled={loading}>{loading ? t("loading") : t("signIn")}</Button>
              <p className="text-xs text-muted">{t("mfaNote")}</p>
            </form>
          </CardContent>
        </Card>
        <div className="flex gap-2">
          <Select value={locale} onChange={e=>setLocale(e.target.value as any)} className="flex-1">{locales.map(l=><option key={l.value} value={l.value}>{l.label}</option>)}</Select>
          <Select value={theme||"system"} onChange={e=>setTheme(e.target.value)} className="flex-1">
            <option value="system">{t("system")}</option><option value="light">{t("light")}</option><option value="dark">{t("dark")}</option>
          </Select>
        </div>
      </div>
    </div>
  );
}
