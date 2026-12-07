import { SiteShell, PageHeader } from "./site-shell";
import { pick, site, type RichPage } from "../content";
import type { Locale } from "@tarjuman/i18n";
import Link from "next/link";

export function RichPageView({ locale, page }: { locale: Locale; page: RichPage }) {
  const common = pick(locale, site.common);
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={page.eyebrow} title={page.title} description={page.body} />
      <div className="py-12 space-y-14">
        {page.sections.map((section) => (
          <section key={section.title} className="grid gap-6 lg:grid-cols-[.9fr_1.1fr] items-start">
            <div>
              {section.eyebrow ? <p className="text-sm font-medium text-[#A78BFA] mb-2">{section.eyebrow}</p> : null}
              <h2 className="text-2xl font-semibold tracking-tight">{section.title}</h2>
              <p className="mt-3 text-[#B8B8CC] leading-7">{section.body}</p>
              {section.bullets ? (
                <ul className="mt-4 space-y-2 text-sm text-[#D7D7E6]">
                  {section.bullets.map((b) => <li key={b} className="flex gap-2"><span className="mt-1.5 size-1.5 rounded-full bg-[#8B5CF6] shrink-0" />{b}</li>)}
                </ul>
              ) : null}
              {section.note ? <p className="mt-4 text-xs text-[#8D8DA5]">{section.note}</p> : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {(section.cards ?? []).map((card) => (
                <div key={card.title} className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-5">
                  {card.badge ? <span className="inline-flex rounded-full bg-[#8B5CF6]/15 px-2 py-0.5 text-[11px] text-[#CBB7FF] mb-3">{card.badge}</span> : null}
                  <h3 className="font-semibold">{card.title}</h3>
                  <p className="mt-2 text-sm text-[#B8B8CC] leading-6">{card.body}</p>
                </div>
              ))}
            </div>
          </section>
        ))}
        {page.cta ? (
          <div className="rounded-2xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/10 p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">{common.availableAtLaunch}</h2>
              <p className="mt-2 text-sm text-[#CFCFE2]">{common.illustrative}</p>
            </div>
            <Link href={page.cta.href} className="inline-flex items-center justify-center rounded-md bg-[#8B5CF6] px-5 py-3 text-sm font-medium text-white hover:bg-[#7C4FE3]">{page.cta.label}</Link>
          </div>
        ) : null}
      </div>
    </SiteShell>
  );
}
