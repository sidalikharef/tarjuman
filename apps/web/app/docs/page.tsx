import { SiteShell, PageHeader } from "../components/site-shell";

export default function Page() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Docs" title="Documentation." description="Product and developer documentation lives in the repository and will expand as features are verified." />
      <section className="py-14 grid gap-6 md:grid-cols-2">
        {[
          ["Getting started", "Build and run Tarjuman from source on Linux.", "/docs"],
          ["Architecture", "Monorepo structure, desktop shell, web app, and Python engine.", "/docs"],
          ["Functional audit", "What is real, partial, or planned.", "/roadmap"],
          ["Roadmap", "Planned milestones and platform direction.", "/roadmap"],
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
