import Link from "next/link";
import { isRtlLocale, type Locale } from "@tarjuman/i18n";
import { pick, site } from "../content";
import { LanguageSwitcher } from "./language-switcher";

const navFor = (locale: Locale) => {
  const n = pick(locale, site.nav);
  return [
    { href: `/${locale}/product`, label: n.product },
    { href: `/${locale}/features`, label: n.features },
    { href: `/${locale}/languages`, label: pick(locale,{en:"Languages",fr:"Langues",ar:"اللغات",it:"Lingue","zh-CN":"语言"}) },
    { href: `/${locale}/developers`, label: n.developers },
    { href: `/${locale}/docs`, label: n.docs },
    { href: `/${locale}/downloads`, label: n.downloads },
  ];
};

export function SiteShell({ children, locale = "en" as Locale, path = "" }: { children: React.ReactNode; locale?: Locale; path?: string }) {
  const items = navFor(locale);
  const common = pick(locale, site.common);
  const footer = pick(locale, site.footer);
  const dir = isRtlLocale(locale) ? "rtl" : "ltr";
  const switchHref = (l: Locale) => `/${l}${path ? `/${path}` : ""}`;
  return (
    <main dir={dir} className="min-h-screen bg-[#0D0E19] text-[#F5F5FA] overflow-x-hidden">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <header className="flex min-h-16 items-center justify-between border-b border-[#2A2B42] gap-4 py-3">
          <Link href={`/${locale}`} className="flex items-center gap-3 font-semibold tracking-tight shrink-0">
            <img src="/brand/logo.svg" alt="Tarjuman" className="size-8 rounded-lg" />
            <span>Tarjuman</span>
          </Link>
          <nav className="hidden items-center gap-5 text-sm text-[#B8B8CC] xl:flex">
            {items.map((n) => <Link key={n.href} href={n.href} className="hover:text-white transition-colors">{n.label}</Link>)}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher locale={locale} />
            <Link href={`/${locale}/downloads`} className="inline-flex items-center gap-2 rounded-md bg-[#8B5CF6] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#7C4FE3] transition-colors whitespace-nowrap">{common.comingSoon}</Link>
          </div>
        </header>
        {children}
        <footer className="border-t border-[#2A2B42] py-10 text-sm text-[#9696AE] mt-16">
          <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-5">
            <div className="xl:col-span-2">
              <div className="flex items-center gap-2 font-medium text-[#F5F5FA]"><img src="/brand/logo.svg" alt="Tarjuman" className="size-6 rounded" /><span>Tarjuman</span></div>
              <p className="mt-3 max-w-sm leading-6">{footer.tagline}</p>
              <p className="mt-4 text-xs text-[#8D8DA5]">{common.availableAtLaunch}</p>
            </div>
            <div>
              <p className="font-medium text-[#F5F5FA] mb-3">{footer.product}</p>
              <div className="flex flex-col gap-2">
                <Link href={`/${locale}/product`} className="hover:text-white">{pick(locale,site.nav).product}</Link>
                <Link href={`/${locale}/transcription`} className="hover:text-white">{pick(locale,{en:"Transcription",fr:"Transcription",ar:"النسخ",it:"Trascrizione","zh-CN":"转写"})}</Link>
                <Link href={`/${locale}/translation`} className="hover:text-white">{pick(locale,{en:"Translation",fr:"Traduction",ar:"الترجمة",it:"Traduzione","zh-CN":"翻译"})}</Link>
                <Link href={`/${locale}/notes`} className="hover:text-white">{pick(locale,{en:"AI notes",fr:"Notes IA",ar:"ملاحظات الذكاء الاصطناعي",it:"Note IA","zh-CN":"AI 笔记"})}</Link>
                <Link href={`/${locale}/desktop`} className="hover:text-white">{pick(locale,{en:"Desktop app",fr:"Application desktop",ar:"تطبيق سطح المكتب",it:"App desktop","zh-CN":"桌面应用"})}</Link>
                <Link href={`/${locale}/mobile`} className="hover:text-white">{pick(locale,{en:"Mobile app",fr:"Application mobile",ar:"تطبيق الجوال",it:"App mobile","zh-CN":"移动应用"})}</Link>
              </div>
            </div>
            <div>
              <p className="font-medium text-[#F5F5FA] mb-3">{footer.resources}</p>
              <div className="flex flex-col gap-2">
                <Link href={`/${locale}/docs`} className="hover:text-white">{pick(locale,site.nav).docs}</Link>
                <Link href={`/${locale}/developers`} className="hover:text-white">{pick(locale,site.nav).developers}</Link>
                <Link href={`/${locale}/api`} className="hover:text-white">API</Link>
                <Link href={`/${locale}/sdk`} className="hover:text-white">SDK</Link>
                <Link href={`/${locale}/how-it-works`} className="hover:text-white">{pick(locale,{en:"How it works",fr:"Comment ça marche",ar:"كيف يعمل",it:"Come funziona","zh-CN":"工作原理"})}</Link>
                <Link href={`/${locale}/changelog`} className="hover:text-white">{pick(locale,{en:"Changelog",fr:"Journal des modifications",ar:"سجل التغييرات",it:"Changelog","zh-CN":"更新日志"})}</Link>
              </div>
            </div>
            <div>
              <p className="font-medium text-[#F5F5FA] mb-3">{footer.company}</p>
              <div className="flex flex-col gap-2">
                <Link href={`/${locale}/about`} className="hover:text-white">{pick(locale, site.nav).about}</Link>
                <Link href={`/${locale}/use-cases`} className="hover:text-white">{pick(locale,{en:"Use cases",fr:"Cas d’usage",ar:"حالات الاستخدام",it:"Casi d’uso","zh-CN":"使用场景"})}</Link>
                <Link href={`/${locale}/security`} className="hover:text-white">{pick(locale,{en:"Security",fr:"Sécurité",ar:"الأمان",it:"Sicurezza","zh-CN":"安全"})}</Link>
                <Link href={`/${locale}/roadmap`} className="hover:text-white">{pick(locale,site.nav).roadmap}</Link>
                <Link href={`/${locale}/contact`} className="hover:text-white">{pick(locale,{en:"Contact",fr:"Contact",ar:"تواصل",it:"Contatto","zh-CN":"联系"})}</Link>
                <Link href={`/${locale}/faq`} className="hover:text-white">FAQ</Link>
                <Link href={`/${locale}/privacy-policy`} className="hover:text-white">{pick(locale,{en:"Privacy policy",fr:"Politique de confidentialité",ar:"سياسة الخصوصية",it:"Informativa privacy","zh-CN":"隐私政策"})}</Link>
                <Link href={`/${locale}/terms`} className="hover:text-white">{pick(locale,{en:"Terms",fr:"Conditions",ar:"الشروط",it:"Termini","zh-CN":"条款"})}</Link>
              </div>
            </div>
          </div>
          <p className="mt-8 text-xs">{footer.rights(new Date().getFullYear())}</p>
          <p className="mt-2 text-xs text-[#7E7E96] max-w-4xl leading-5">{footer.attribution}</p>
        </footer>
      </div>
    </main>
  );
}

export function PageHeader({ eyebrow, title, description }: { eyebrow?: string; title: string; description: string }) {
  return (
    <div className="py-14 md:py-20 border-b border-[#2A2B42]">
      {eyebrow ? <p className="text-sm font-medium text-[#A78BFA] mb-3">{eyebrow}</p> : null}
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl max-w-4xl">{title}</h1>
      <p className="mt-4 text-lg text-[#B8B8CC] max-w-2xl leading-8">{description}</p>
    </div>
  );
}
