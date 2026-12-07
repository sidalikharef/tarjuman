import { SiteShell, PageHeader } from "../../components/site-shell";
import { createTranslator, normalizeLocale, type Locale } from "@tarjuman/i18n";

const items = [
          {title:'Updates', body:'Release notes, roadmap, and product updates will be published as milestones are verified.'},
          {title:'Feedback', body:'Feedback channels will be announced closer to launch.'},
          {title:'Launch', body:'Public availability is coming soon. Free to use at launch.'},
          {title:'Languages', body:'English, French, Arabic, Italian, and Chinese interfaces are being rolled out across the product.'}
];

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const tr = createTranslator(locale);
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={tr("community.eyebrow")} title={tr("community.title")} description={tr("community.body")} />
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
