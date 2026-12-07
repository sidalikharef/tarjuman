"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useI18n, locales } from "@/lib/i18n";
import { getSession, setSession, api } from "@/lib/api";
import { Button, Select } from "@/components/ui";
import { useTheme } from "next-themes";
import { LayoutDashboard, Users, Building2, Shield, Cog, Activity, KeyRound, Gauge, HardDrive, HeartPulse, ScrollText, Bot, Plug, BarChart3, LogOut, Languages } from "lucide-react";

const nav = [
  { href: "/dashboard", key: "dashboard", icon: LayoutDashboard },
  { href: "/users", key: "users", icon: Users },
  { href: "/workspaces", key: "workspaces", icon: Building2 },
  { href: "/administrators", key: "administrators", icon: Shield },
  { href: "/jobs", key: "jobs", icon: Cog },
  { href: "/ai-models", key: "aiModels", icon: Bot },
  { href: "/ai-providers", key: "aiProviders", icon: Plug },
  { href: "/api-keys", key: "apiKeys", icon: KeyRound },
  { href: "/api-usage", key: "apiUsage", icon: BarChart3 },
  { href: "/rate-limits", key: "rateLimits", icon: Gauge },
  { href: "/storage", key: "storage", icon: HardDrive },
  { href: "/health", key: "health", icon: HeartPulse },
  { href: "/audit-logs", key: "auditLogs", icon: ScrollText },
  { href: "/settings", key: "settings", icon: Activity },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { t, locale, setLocale } = useI18n();
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const s = getSession();
    if (!s?.access_token) { router.replace("/login"); return; }
    api<{user:any}>("/v1/auth/me").then((me) => {
      const role = (me as any)?.user?.platform_role || (me as any)?.platform_role || "";
      // also check via admin endpoint
      return api<any>("/v1/admin/stats").then(() => {
        setEmail((me as any)?.user?.email || "");
        setReady(true);
      });
    }).catch(() => { setSession(null); router.replace("/login"); });
  }, [router]);

  if (!ready) return <div className="min-h-screen flex items-center justify-center text-muted">{t("loading")}</div>;

  return (
    <div className="min-h-screen md:flex">
      <aside className="w-full md:w-72 border-b md:border-b-0 md:border-r bg-card/70 backdrop-blur p-4 md:min-h-screen">
        <div className="flex items-center gap-3 px-2 py-3 mb-4">
          <div className="h-10 w-10 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-bold">T</div>
          <div>
            <div className="font-semibold">{t("appName")}</div>
            <div className="text-xs text-muted">Production console</div>
          </div>
        </div>
        <nav className="space-y-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href as any} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm ${active ? "bg-brand-600 text-white" : "hover:bg-brand-50 dark:hover:bg-brand-900/30 text-fg"}`}>
                <Icon size={16} /><span>{t(item.key)}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-10 border-b bg-bg/80 backdrop-blur px-4 md:px-6 py-3 flex flex-wrap items-center gap-3 justify-between">
          <div className="text-sm text-muted">{t("signedInAs")} <span className="text-fg font-medium">{email}</span></div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-2 text-sm text-muted"><Languages size={14} />
              <Select value={locale} onChange={(e)=>setLocale(e.target.value as any)}>
                {locales.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
              </Select>
            </div>
            <Select value={theme || "system"} onChange={(e)=>setTheme(e.target.value)}>
              <option value="system">{t("system")}</option>
              <option value="light">{t("light")}</option>
              <option value="dark">{t("dark")}</option>
            </Select>
            <Button variant="outline" size="sm" onClick={() => { setSession(null); router.replace("/login"); }}><LogOut size={14} className="mr-2" />{t("signOut")}</Button>
          </div>
        </header>
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
