import { SiteShell, PageHeader } from "../components/site-shell";
export default function Page() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Community" title="Community and feedback." description="Questions, feedback, and launch updates will be shared here as the product evolves." />
      <section className="py-14 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
          <h2 className="font-semibold">Updates</h2>
          <p className="mt-2 text-sm text-[#B8B8CC]">Release notes, roadmap, and product updates will be published as milestones are verified.</p>
        </div>
        <div className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
          <h2 className="font-semibold">Feedback</h2>
          <p className="mt-2 text-sm text-[#B8B8CC]">Feedback channels will be announced closer to launch.</p>
        </div>
      </section>
    </SiteShell>
  );
}
