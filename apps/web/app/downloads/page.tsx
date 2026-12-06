import { SiteShell, PageHeader } from "../components/site-shell";
import { Monitor, Package } from "lucide-react";

export default function Page() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Downloads" title="Get Tarjuman." description="Tarjuman is in active development. Availability is coming soon. Linux is the primary packaged target; other platforms are tracked on the roadmap." />
      <section className="py-14 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-[#8B5CF6]/15 text-[#A78BFA]"><Monitor className="size-5"/></div>
            <div><h2 className="font-semibold">Linux</h2><p className="text-sm text-[#B8B8CC]">Primary development platform</p></div>
          </div>
          <p className="mt-4 text-sm text-[#B8B8CC] leading-6">Linux packages are being prepared. Release availability will be announced when installers are verified.</p>
          <div className="mt-5">
            <span className="inline-flex items-center gap-2 rounded-md bg-[#8B5CF6]/20 px-4 py-2.5 text-sm font-medium text-[#D8CCFF]"><Package className="size-4"/>Coming soon</span>
          </div>
        </div>
        <div className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
          <h2 className="font-semibold">Other platforms</h2>
          <p className="mt-2 text-sm text-[#B8B8CC] leading-6">Windows, macOS, Android, and iOS are not advertised as finished installers yet. Platform work is tracked publicly on the roadmap.</p>
          <ul className="mt-4 space-y-2 text-sm text-[#D8D8E8]">
            <li className="flex justify-between border-b border-[#2A2B42] py-2"><span>Windows</span><span className="text-[#9696AE]">Planned</span></li>
            <li className="flex justify-between border-b border-[#2A2B42] py-2"><span>macOS</span><span className="text-[#9696AE]">Planned</span></li>
            <li className="flex justify-between border-b border-[#2A2B42] py-2"><span>Android</span><span className="text-[#9696AE]">Planned</span></li>
            <li className="flex justify-between py-2"><span>iOS</span><span className="text-[#9696AE]">Planned</span></li>
          </ul>
        </div>
      </section>
    </SiteShell>
  );
}
