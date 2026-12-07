import Link from "next/link";
import { AudioLines, Globe, Mic, FileText, Shield, Github, Download, Check, Languages } from "lucide-react";

const nav = [
  { href: "/features", label: "Features" },
  { href: "/downloads", label: "Downloads" },
  { href: "/docs", label: "Docs" },
  { href: "/changelog", label: "Changelog" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/community", label: "Community" },
];

const features = [
  { icon: Mic, title: "Live transcription", desc: "Capture conversations with a workflow built for meetings, not just dictation." },
  { icon: Languages, title: "Real-time translation", desc: "Follow speech across languages with a clear original-and-translation workspace." },
  { icon: FileText, title: "AI meeting notes", desc: "Turn recordings into structured summaries, decisions, and action items." },
  { icon: Shield, title: "Local-first privacy", desc: "Your meeting data stays under your control. Provider choices are explicit." },
  { icon: Globe, title: "Built for multilingual work", desc: "English, Arabic, French, Italian, Chinese, and experimental Algerian Darija." },
  { icon: AudioLines, title: "Meeting workspace", desc: "Transcript, translation, notes, and exports in one focused desktop app." },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0D0E19] text-[#F5F5FA]">
      <div className="mx-auto max-w-7xl px-6">
        <header className="flex h-16 items-center justify-between border-b border-[#2A2B42]">
          <Link href="/" className="flex items-center gap-3 font-semibold tracking-tight">
            <img src="/brand/logo.svg" alt="Tarjuman" className="size-8 rounded-lg" />
            <span>Tarjuman</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-[#B8B8CC] md:flex">
            {nav.map((n) => <Link key={n.href} href={n.href} className="hover:text-white transition-colors">{n.label}</Link>)}
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/docs" className="hidden sm:inline-flex items-center gap-2 text-sm text-[#B8B8CC] hover:text-white">Docs</Link>
            <Link href="/downloads" className="inline-flex items-center gap-2 rounded-md bg-[#8B5CF6] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#7C4FE3] transition-colors">Coming soon</Link>
          </div>
        </header>

        <section className="py-20 md:py-28">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_.9fr] items-end">
            <div className="max-w-3xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-3 py-1 text-xs text-[#D8CCFF]">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                In active development · Coming soon · Free to use at launch
              </div>
              <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl md:text-7xl">
                Every conversation.
                <span className="block text-[#A78BFA]">Every language.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-[#B8B8CC]">
                Tarjuman is a multilingual meeting assistant for live transcription, translation, and notes.
                Built for people who work across languages and want control over their data.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/downloads" className="inline-flex items-center gap-2 rounded-md bg-[#8B5CF6] px-5 py-3 text-sm font-medium text-white hover:bg-[#7C4FE3] transition-colors">
                  <Download className="size-4" /> See availability
                </Link>
                <Link href="/features" className="inline-flex items-center gap-2 rounded-md border border-[#3A3B55] bg-white/5 px-5 py-3 text-sm font-medium text-white hover:bg-white/10 transition-colors">
                  Explore features
                </Link>
              </div>
              <p className="mt-4 text-xs text-[#8D8DA5]">Coming soon. Free to use at launch. Linux, Windows, macOS, Android, and iOS availability will be announced when ready.</p>
            </div>
            <div className="rounded-2xl border border-[#2A2B42] bg-[#15162A] p-6 shadow-2xl shadow-black/30">
              <div className="text-sm text-[#A78BFA] mb-2">Designed for real meetings</div>
              <div className="text-2xl font-semibold">Transcript. Translation. Notes.</div>
              <p className="mt-3 text-sm leading-7 text-[#B8B8CC]">A focused desktop workspace that keeps original speech, translated output, and AI notes visible at the same time.</p>
              <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                {[["Live","capture"],["3-panel","workspace"],["Local","engine"]].map(([a,b])=>(
                  <div key={a} className="rounded-xl border border-[#2A2B42] bg-[#10111C] p-4"><div className="font-semibold text-white">{a}</div><div className="text-xs text-[#8D8DA5] mt-1">{b}</div></div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="pb-8">
          <div className="overflow-hidden rounded-2xl border border-[#2A2B42] bg-[#121325] shadow-2xl shadow-black/40">
            <div className="flex items-center gap-2 border-b border-[#2A2B42] px-4 py-3 bg-[#15162A]">
              <div className="flex gap-1.5"><span className="size-3 rounded-full bg-white/10"/><span className="size-3 rounded-full bg-white/10"/><span className="size-3 rounded-full bg-white/10"/></div>
              <div className="mx-auto text-xs text-[#8D8DA5]">Tarjuman Desktop</div>
            </div>
            <div className="relative">
              <img src="/screenshots/desktop-overview.png" alt="Tarjuman desktop workspace screenshot" className="w-full block" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D0E19]/20 via-transparent to-transparent pointer-events-none" />
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-[#8D8DA5]">Screenshot of the Tarjuman desktop workspace (development build).</p>
        </section>

        <section className="py-20 border-t border-[#2A2B42]">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#A78BFA]">Features</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Built for real multilingual meetings.</h2>
            <p className="mt-4 text-[#B8B8CC]">Tarjuman brings transcription, translation, and notes into one professional workspace.</p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#8B5CF6]/15 text-[#A78BFA]"><f.icon className="size-5"/></div>
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#B8B8CC]">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="py-20 border-t border-[#2A2B42] grid gap-10 lg:grid-cols-2 items-start">
          <div>
            <p className="text-sm font-medium text-[#A78BFA]">Privacy</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Local-first by design.</h2>
            <p className="mt-4 text-[#B8B8CC] leading-7">Tarjuman is built so meeting data can stay on your machine. Local models and providers are supported where available, and cloud options are explicit choices — not hidden defaults.</p>
            <ul className="mt-6 space-y-3 text-sm text-[#D8D8E8]">
              {["No fake cloud sync","Explicit provider configuration","Local meeting records","Clear privacy controls"].map((t)=>(<li key={t} className="flex items-center gap-2"><Check className="size-4 text-[#A78BFA]"/>{t}</li>))}
            </ul>
          </div>
          <div className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
            <div className="text-sm font-medium mb-4">Language support</div>
            <div className="flex flex-wrap gap-2">
              {["English","Arabic","French","Italian","Chinese","Algerian Darija (experimental)"].map(l=>(<span key={l} className="rounded-full border border-[#2A2B42] bg-white/5 px-3 py-1.5 text-sm text-[#D8D8E8]">{l}</span>))}
            </div>
            <div className="mt-6 border-t border-[#2A2B42] pt-4 text-sm text-[#B8B8CC]">RTL interfaces and Arabic-first workflows are a core part of the product.</div>
          </div>
        </section>

        <section className="py-20 border-t border-[#2A2B42]">
          <div className="rounded-2xl border border-[#8B5CF6]/20 bg-gradient-to-b from-[#8B5CF6]/15 to-transparent p-8 md:p-12 text-center">
            <h2 className="text-3xl font-semibold tracking-tight">Understand every meeting.</h2>
            <p className="mt-3 text-[#B8B8CC]">Tarjuman is in active development. Coming soon. Free to use at launch.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/downloads" className="inline-flex items-center gap-2 rounded-md bg-[#8B5CF6] px-5 py-3 text-sm font-medium text-white hover:bg-[#7C4FE3]">See availability</Link>
              <Link href="/roadmap" className="inline-flex items-center gap-2 rounded-md border border-[#3A3B55] px-5 py-3 text-sm font-medium hover:bg-white/5">See roadmap</Link>
            </div>
          </div>
        </section>

        <footer className="border-t border-[#2A2B42] py-10 text-sm text-[#9696AE]">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-3 font-medium text-[#F5F5FA]"><img src="/brand/logo.svg" alt="Tarjuman" className="size-7 rounded-lg"/>Tarjuman</div>
              <p className="mt-2">Multilingual meeting assistant. In active development. Coming soon.</p>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {nav.map(n=><Link key={n.href} href={n.href} className="hover:text-white">{n.label}</Link>)}
              <Link href="/privacy" className="hover:text-white">Privacy</Link>
            </div>
          </div>
          <p className="mt-6 text-xs">© {new Date().getFullYear()} Tarjuman. Free to use at launch. Temporary website: tarjuman.sidalikharef.cc.</p>
          <p className="mt-2 text-xs text-[#7E7E96]">Portions of Tarjuman are derived from Cicada by wquguru (Apache-2.0). Tarjuman is a derivative work; Cicada is not affiliated with this release.</p>
        </footer>
      </div>
    </main>
  );
}
