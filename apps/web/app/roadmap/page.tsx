import { SiteShell, PageHeader } from "../components/site-shell";
const items = [
  ["M1-M3", "Monorepo and quality baseline", "Workspace structure, CI, tests, and migration foundation."],
  ["M4", "Real engine integration", "Connect desktop UI to the local Python engine with real meeting lifecycle and transcripts."],
  ["M5", "Desktop product UX", "Complete meeting workspace, settings, exports, and polished local-first workflows."],
  ["M6-M7", "Packaging and release", "Linux packaging, release artifacts, and verified installers."],
  ["M8+", "Platform expansion", "Windows, macOS, Android, and iOS follow after Linux parity."],
];
export default function Page() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Roadmap" title="Built in verified milestones." description="Tarjuman ships capabilities only when they are real, tested, and documented." />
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
