import { SiteShell, PageHeader } from "../components/site-shell";
export default function Page() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Changelog" title="What’s changing." description="User-visible changes are tracked in the repository changelog." />
      <section className="py-14 prose prose-invert max-w-3xl">
        <div className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
          <h2 className="text-lg font-semibold">0.0.0 — in development</h2>
          <ul className="mt-4 space-y-2 text-sm text-[#B8B8CC] list-disc pl-5">
            <li>New monorepo structure for desktop, web, engine, and shared packages.</li>
            <li>React + Vite desktop shell with shadcn/ui components.</li>
            <li>Next.js marketing website foundation.</li>
            <li>JSON-RPC engine bridge for meeting data.</li>
          </ul>
          <p className="mt-4 text-sm text-[#F5F5FA]0">See the full changelog in the repository for detailed history.</p>
        </div>
      </section>
    </SiteShell>
  );
}
