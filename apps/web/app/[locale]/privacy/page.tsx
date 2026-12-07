import { SiteShell, PageHeader } from "../../components/site-shell";
import { createTranslator, normalizeLocale, type Locale } from "@tarjuman/i18n";

const items = [
          {title:'Local data', body:'Meeting records, transcripts, and settings are intended to be stored locally unless you explicitly export or share them.'},
          {title:'No hidden uploads', body:'This website does not access private local meeting data. Cloud AI providers are opt-in configuration choices.'},
          {title:'Credentials', body:'API keys are intended to be stored securely and never exposed in frontend logs.'},
          {title:'Public site', body:'This temporary website provides product information only. It does not offer public accounts, payments, or application downloads yet.'}
];

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const tr = createTranslator(locale);
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={tr("privacy.eyebrow")} title={tr("privacy.title")} description={tr("privacy.body")} />
      <section className="py-14 grid gap-6 md:grid-cols-2">
        {items.map((item) => (
          <div key={item.title} className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
            <h2 className="font-semibold">{item.title}</h2>
            <p className="mt-2 text-sm text-[#B8B8CC] leading-6">{item.body}</p>
          </div>
        ))}
      </section>
    </SiteShell>
  );
}
