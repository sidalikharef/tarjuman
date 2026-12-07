import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isRtlLocale, localeMeta, locales, normalizeLocale, t } from "@tarjuman/i18n";
import { HtmlLangDir } from "../components/html-lang-dir";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tarjuman.sidalikharef.cc";

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const title = `Tarjuman — ${t(locale, "marketing.heroTitleA")} ${t(locale, "marketing.heroTitleB")}`;
  const description = t(locale, "marketing.heroBody");
  return {
    title,
    description,
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries([...locales.map((l) => [l, `/${l}`]), ["x-default", "/en"]]),
    },
    icons: { icon: "/favicon.svg", shortcut: "/favicon.svg", apple: "/brand/logo.svg" },
    openGraph: {
      title: "Tarjuman",
      description,
      url: `${siteUrl}/${locale}`,
      siteName: "Tarjuman",
      type: "website",
      locale: localeMeta[locale].og,
    },
    robots: { index: true, follow: true },
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  if (!locales.includes(locale)) notFound();
  const dir = isRtlLocale(locale) ? "rtl" : "ltr";
  return <><HtmlLangDir lang={locale} dir={dir} />{children}</>;
}
