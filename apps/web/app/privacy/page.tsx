import { SiteShell, PageHeader } from "../components/site-shell";
export default function Page() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Privacy" title="Your meetings stay yours." description="Tarjuman is designed as a local-first application. This page describes the product privacy model." />
      <section className="py-14 max-w-3xl space-y-6 text-sm leading-7 text-zinc-400">
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-6 space-y-4">
          <p><strong className="text-zinc-200">Local data.</strong> Meeting records, transcripts, and settings are stored locally by the desktop application unless you explicitly export or share them.</p>
          <p><strong className="text-zinc-200">No hidden uploads.</strong> The website does not access private local meeting data. Cloud AI providers are opt-in configuration choices.</p>
          <p><strong className="text-zinc-200">Credentials.</strong> API keys are intended to be stored securely by the desktop/engine layer and never exposed in frontend logs.</p>
          <p><strong className="text-zinc-200">Open source.</strong> The code is available for inspection under Apache-2.0.</p>
        </div>
      </section>
    </SiteShell>
  );
}
