import { SiteShell, PageHeader } from "../components/site-shell";
const items = [
  ["Now", "Active development", "Core meeting workspace, local engine integration, and product quality."],
  ["Next", "Verified packaging", "Linux, Windows, macOS, Android, and iOS availability will be announced after verified builds."],
  ["Launch", "Free to use at launch", "Public availability and downloads are coming soon."],
  ["After launch", "Platform expansion", "More platform coverage and product improvements based on verified milestones."],
];
export default function Page() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Roadmap" title="Built in verified milestones." description="Tarjuman is in active development. Capabilities are published only when they are real, tested, and documented." />
      <section className="py-14 space-y-4">
        {items.map(([phase,title,body]) => (
          <div key={phase} className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6 flex gap-5">
            <div className="text-sm font-mono text-[#A78BFA] w-16 shrink-0">{phase}</div>
            <div><h2 className="font-semibold">{title}</h2><p className="mt-1 text-sm text-[#B8B8CC]">{body}</p></div>
          </div>
        ))}
      </section>
    </SiteShell>
  );
}
