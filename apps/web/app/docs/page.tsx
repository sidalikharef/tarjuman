import { SiteShell, PageHeader } from "../components/site-shell";

export default function Page() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Docs" title="Documentation." description="Product documentation will expand as features are verified. Tarjuman is in active development and coming soon." />
      <section className="py-14 grid gap-6 md:grid-cols-2">
        {[
          ["Getting started", "Setup guidance will be published when verified public builds are available.", "/downloads"],
          ["Product overview", "Learn what Tarjuman does for multilingual meetings.", "/features"],
          ["Availability", "Linux, Windows, macOS, Android, and iOS downloads are coming soon.", "/downloads"],
          ["Roadmap", "See planned milestones and platform direction.", "/roadmap"],
        ].map(([title, body, href]) => (
          <a key={title} href={href} className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6 hover:bg-[#1A1B31] transition-colors">
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-2 text-sm text-[#B8B8CC] leading-6">{body}</p>
          </a>
        ))}
      </section>
    </SiteShell>
  );
}
