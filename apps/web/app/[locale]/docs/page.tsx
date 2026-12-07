import { SiteShell, PageHeader } from "../../components/site-shell";
import { createTranslator, normalizeLocale, type Locale } from "@tarjuman/i18n";

const items = [
          {title:'Getting started', body:'Setup guidance will be published when verified public builds are available.'},
          {title:'Product overview', body:'Learn what Tarjuman does for multilingual meetings.'},
          {title:'Availability', body:'Linux, Windows, macOS, Android, and iOS downloads are coming soon.'},
          {title:'Roadmap', body:'See planned milestones and platform direction.'}
];

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const tr = createTranslator(locale);
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={tr("docs.eyebrow")} title={tr("docs.title")} description={tr("docs.body")} />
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
