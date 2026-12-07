import Link from "next/link";
import { createTranslator, isRtlLocale, localeMeta, locales, type Locale } from "@tarjuman/i18n";

const nav = (locale: Locale) => {
  const tr = createTranslator(locale);
  return [
    { href: `/${locale}/features`, label: tr("nav.features") },
    { href: `/${locale}/downloads`, label: tr("nav.downloads") },
    { href: `/${locale}/docs`, label: tr("nav.docs") },
    { href: `/${locale}/roadmap`, label: tr("nav.roadmap") },
    { href: `/${locale}/changelog`, label: tr("nav.changelog") },
    { href: `/${locale}/community`, label: tr("nav.community") },
  ];
};

export function SiteShell({ children, locale = "en" as Locale }: { children: React.ReactNode; locale?: Locale }) {
  const tr = createTranslator(locale);
  const items = nav(locale);
  return (
    <main className="min-h-screen bg-[#0D0E19] text-[#F5F5FA]">
      <div className="mx-auto max-w-7xl px-6">
        <header className="flex h-16 items-center justify-between border-b border-[#2A2B42] gap-4">
          <Link href={`/${locale}`} className="flex items-center gap-3 font-semibold tracking-tight">
            <img src="/brand/logo.svg" alt="Tarjuman" className="size-8 rounded-lg" />
            <span>Tarjuman</span>
          </Link>
          <nav className="hidden items-center gap-5 text-sm text-[#B8B8CC] lg:flex">
            {items.map((n) => <Link key={n.href} href={n.href} className="hover:text-white transition-colors">{n.label}</Link>)}
          </nav>
          <div className="flex items-center gap-3">
            <details className="relative text-sm">
              <summary className="list-none cursor-pointer rounded-md border border-[#2A2B42] bg-white/5 px-3 py-2 text-[#D8D8E8] hover:bg-white/10">{localeMeta[locale].nativeName}</summary>
              <div className="absolute right-0 mt-2 w-44 rounded-xl border border-[#2A2B42] bg-[#15162A] p-1 shadow-xl z-20">
                {locales.map((l) => (
                  <Link key={l} href={`/${l}`} className={`block rounded-lg px-3 py-2 hover:bg-white/5 ${l===locale?"text-white":"text-[#B8B8CC]"}`}>
                    {localeMeta[l].nativeName}
                  </Link>
                ))}
              </div>
            </details>
            <Link href={`/${locale}/downloads`} className="inline-flex items-center gap-2 rounded-md bg-[#8B5CF6] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#7C4FE3] transition-colors">{tr("common.comingSoon")}</Link>
          </div>
        </header>
        {children}
        <footer className="border-t border-[#2A2B42] py-10 text-sm text-[#9696AE] mt-16">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-2 font-medium text-[#F5F5FA]"><img src="/brand/logo.svg" alt="Tarjuman" className="size-6 rounded" /><span>Tarjuman</span></div>
              <p className="mt-2">{tr("marketing.footerTagline")}</p>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {items.map(n=><Link key={n.href} href={n.href} className="hover:text-white">{n.label}</Link>)}
              <Link href={`/${locale}/privacy`} className="hover:text-white">{tr("nav.privacy")}</Link>
            </div>
          </div>
          <p className="mt-6 text-xs">{tr("marketing.footerRights", { year: new Date().getFullYear() })}</p>
          <p className="mt-2 text-xs text-[#7E7E96]">{tr("marketing.footerAttribution")}</p>
        </footer>
      </div>
    </main>
  );
}

export function PageHeader({ eyebrow, title, description }: { eyebrow?: string; title: string; description: string }) {
  return (
    <div className="py-16 md:py-20 border-b border-[#2A2B42]">
      {eyebrow ? <p className="text-sm font-medium text-[#A78BFA] mb-3">{eyebrow}</p> : null}
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl max-w-3xl">{title}</h1>
      <p className="mt-4 text-lg text-[#B8B8CC] max-w-2xl leading-8">{description}</p>
    </div>
  );
}
