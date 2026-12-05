import { SiteShell, PageHeader } from "../components/site-shell";
import { Github, Package, Monitor } from "lucide-react";

export default function Page() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Downloads" title="Get Tarjuman." description="Tarjuman is in active development. Linux is the primary packaged target today; other platforms are tracked on the roadmap." />
      <section className="py-14 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400"><Monitor className="size-5"/></div>
            <div><h2 className="font-semibold">Linux</h2><p className="text-sm text-zinc-400">Fedora / RPM-first workflow</p></div>
          </div>
          <p className="mt-4 text-sm text-zinc-400 leading-6">Source builds and local packaging are available in the repository. Release artifacts will be published on GitHub Releases when ready.</p>
          <div className="mt-5 flex gap-3">
            <a href="https://github.com/sidalikharef/tarjuman/releases" className="inline-flex items-center gap-2 rounded-md bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-400"><Package className="size-4"/>Releases</a>
            <a href="https://github.com/sidalikharef/tarjuman" className="inline-flex items-center gap-2 rounded-md border border-white/15 px-4 py-2.5 text-sm font-medium hover:bg-white/5"><Github className="size-4"/>Source</a>
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-6">
          <h2 className="font-semibold">Other platforms</h2>
          <p className="mt-2 text-sm text-zinc-400 leading-6">Windows, macOS, Android, and iOS are not advertised as finished installers yet. Platform work is tracked publicly on the roadmap.</p>
          <ul className="mt-4 space-y-2 text-sm text-zinc-300">
            <li className="flex justify-between border-b border-white/5 py-2"><span>Windows</span><span className="text-zinc-500">Planned</span></li>
            <li className="flex justify-between border-b border-white/5 py-2"><span>macOS</span><span className="text-zinc-500">Reference/upstream</span></li>
            <li className="flex justify-between border-b border-white/5 py-2"><span>Android</span><span className="text-zinc-500">Planned</span></li>
            <li className="flex justify-between py-2"><span>iOS</span><span className="text-zinc-500">Planned</span></li>
          </ul>
        </div>
      </section>
    </SiteShell>
  );
}
