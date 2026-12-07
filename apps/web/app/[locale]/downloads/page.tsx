import { SiteShell, PageHeader } from "../../components/site-shell";
import { createTranslator, normalizeLocale, type Locale } from "@tarjuman/i18n";
import { Monitor, Apple, Smartphone, Download } from "lucide-react";

const platforms = [
  { name: "Linux", icon: Monitor, status: "Coming soon", note: "Linux packages are being prepared and will be published after verification.", items: ["AppImage", "DEB", "RPM"] },
  { name: "Windows", icon: Monitor, status: "Coming soon", note: "Windows installer availability will be announced after verified packaging.", items: ["Windows installer"] },
  { name: "macOS", icon: Apple, status: "Coming soon", note: "macOS builds will be published after Apple platform verification.", items: ["Apple Silicon", "Intel"] },
  { name: "Android", icon: Smartphone, status: "Coming soon", note: "Android distribution will be announced after mobile release readiness.", items: ["Google Play", "APK"] },
  { name: "iOS", icon: Smartphone, status: "Coming soon", note: "iOS availability will be announced after TestFlight/App Store readiness.", items: ["App Store"] },
];

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const tr = createTranslator(locale);
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={tr("downloads.eyebrow")} title={tr("downloads.title")} description={tr("downloads.body")} />
      <section className="py-14 grid gap-6 lg:grid-cols-2">
        {platforms.map((platform) => (
          <div key={platform.name} className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-[#8B5CF6]/15 text-[#A78BFA]"><platform.icon className="size-5"/></div>
              <div><h2 className="font-semibold">{platform.name}</h2><p className="text-sm text-[#B8B8CC]">{platform.status}</p></div>
            </div>
            <p className="mt-4 text-sm text-[#B8B8CC] leading-6">{platform.note}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {platform.items.map((item) => (
                <button key={item} type="button" disabled aria-disabled="true" className="inline-flex items-center gap-2 rounded-md border border-[#3A3B55] bg-white/5 px-4 py-2.5 text-sm font-medium text-[#9696AE] cursor-not-allowed">
                  <Download className="size-4"/> {item} — {tr("common.comingSoon")}
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>
      <p className="pb-4 text-sm text-[#8D8DA5]">{tr("downloads.note")}</p>
    </SiteShell>
  );
}
