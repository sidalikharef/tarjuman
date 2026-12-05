import { SiteShell, PageHeader } from "../components/site-shell";
export default function Page() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Community" title="Built in the open." description="Tarjuman is open source. Contributions, bug reports, and feedback are welcome." />
      <section className="py-14 grid gap-6 md:grid-cols-2">
        <a href="https://github.com/sidalikharef/tarjuman" className="rounded-xl border border-white/10 bg-white/[0.02] p-6 hover:bg-white/[0.04]">
          <h2 className="font-semibold">GitHub</h2>
          <p className="mt-2 text-sm text-zinc-400">Source code, issues, releases, and roadmap.</p>
        </a>
        <a href="https://github.com/sidalikharef/tarjuman/issues" className="rounded-xl border border-white/10 bg-white/[0.02] p-6 hover:bg-white/[0.04]">
          <h2 className="font-semibold">Issues</h2>
          <p className="mt-2 text-sm text-zinc-400">Report bugs or request features with clear reproduction steps.</p>
        </a>
      </section>
    </SiteShell>
  );
}
