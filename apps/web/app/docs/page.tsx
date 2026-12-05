import { SiteShell, PageHeader } from "../components/site-shell";

export default function Page() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Docs" title="Documentation." description="Product and developer documentation lives in the repository and will expand as features are verified." />
      <section className="py-14 grid gap-6 md:grid-cols-2">
        {[
          ["Getting started", "Build and run Tarjuman from source on Linux.", "https://github.com/sidalikharef/tarjuman#readme"],
          ["Architecture", "Monorepo structure, desktop shell, web app, and Python engine.", "https://github.com/sidalikharef/tarjuman/blob/feat/modern-monorepo/docs/ARCHITECTURE.md"],
          ["Functional audit", "What is real, partial, or planned.", "https://github.com/sidalikharef/tarjuman/blob/feat/modern-monorepo/docs/FUNCTIONAL_AUDIT.md"],
          ["Roadmap", "Planned milestones and platform direction.", "/roadmap"],
        ].map(([title, body, href]) => (
          <a key={title} href={href} className="rounded-xl border border-white/10 bg-white/[0.02] p-6 hover:bg-white/[0.04] transition-colors">
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-2 text-sm text-zinc-400 leading-6">{body}</p>
          </a>
        ))}
      </section>
    </SiteShell>
  );
}
