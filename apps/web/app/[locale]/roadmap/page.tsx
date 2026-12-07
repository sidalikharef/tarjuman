import { SiteShell, PageHeader } from "../../components/site-shell";
import { createTranslator, normalizeLocale, type Locale } from "@tarjuman/i18n";

const items = [
          {title:'Now', body:'Core meeting workspace, local engine integration, and product quality.'},
          {title:'Next', body:'Linux, Windows, macOS, Android, and iOS availability will be announced after verified builds.'},
          {title:'Launch', body:'Public availability and downloads are coming soon. Free to use at launch.'},
          {title:'After launch', body:'More platform coverage and product improvements based on verified milestones.'}
];

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const tr = createTranslator(locale);
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={tr("roadmap.eyebrow")} title={tr("roadmap.title")} description={tr("roadmap.body")} />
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
