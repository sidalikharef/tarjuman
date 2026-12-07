import { SiteShell, PageHeader } from "../components/site-shell";
export default function Page() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Privacy" title="Your meetings stay yours." description="Tarjuman is designed as a local-first product. This page describes the product privacy model for the coming launch." />
      <section className="py-14 max-w-3xl space-y-6 text-sm leading-7 text-[#B8B8CC]">
        <div className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6 space-y-4">
          <p><strong className="text-[#EAEAEE]">Local data.</strong> Meeting records, transcripts, and settings are intended to be stored locally by the desktop application unless you explicitly export or share them.</p>
          <p><strong className="text-[#EAEAEE]">No hidden uploads.</strong> This website does not access private local meeting data. Cloud AI providers are opt-in configuration choices.</p>
          <p><strong className="text-[#EAEAEE]">Credentials.</strong> API keys are intended to be stored securely and never exposed in frontend logs.</p>
          <p><strong className="text-[#EAEAEE]">Public site.</strong> This temporary website provides product information only. It does not offer public accounts, payments, or application downloads yet.</p>
        </div>
      </section>
    </SiteShell>
  );
}
