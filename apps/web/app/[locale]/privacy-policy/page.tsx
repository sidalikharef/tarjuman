import { RichPageView } from "../../components/rich-page";
import { normalizeLocale, type Locale } from "@tarjuman/i18n";
import { pages, pick } from "../../content";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const page = pick(locale, pages['privacy-policy']);
  return <RichPageView locale={locale} page={page} />;
}
