import { SiteShell, PageHeader } from "../../components/site-shell";
import { createTranslator, normalizeLocale, type Locale } from "@tarjuman/i18n";

const items = [
          {title:'In active development', body:'Desktop meeting workspace for transcription, translation, and notes.'},
          {title:'Local-first workflow', body:'Meeting data control with explicit provider settings.'},
          {title:'Public website', body:'Product information, roadmap, and launch status.'},
          {title:'Platform availability', body:'Application downloads remain coming soon until verified builds are ready.'}
];

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const tr = createTranslator(locale);
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={tr("changelog.eyebrow")} title={tr("changelog.title")} description={tr("changelog.body")} />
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
