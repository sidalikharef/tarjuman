import { SiteShell, PageHeader } from "../components/site-shell";
export default function Page() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Changelog" title="What’s changing." description="Tarjuman is in active development. Verified user-visible updates will be posted here." />
      <section className="py-14 prose prose-invert max-w-3xl">
        <div className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
          <h2 className="text-lg font-semibold">In active development</h2>
          <ul className="mt-4 space-y-2 text-sm text-[#B8B8CC] list-disc pl-5">
            <li>Desktop meeting workspace for transcription, translation, and notes.</li>
            <li>Local-first meeting workflow with explicit provider controls.</li>
            <li>Public website and launch information.</li>
            <li>Platform packaging and availability: coming soon.</li>
          </ul>
          <p className="mt-4 text-sm text-[#8D8DA5]">Release details will be published when verified builds are available.</p>
        </div>
      </section>
    </SiteShell>
  );
}
