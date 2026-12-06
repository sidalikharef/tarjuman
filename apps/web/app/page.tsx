import Link from "next/link";
import { AudioLines, Globe, Mic, FileText, Shield, Github, Download, Check, Languages } from "lucide-react";

const nav = [
  { href: "/features", label: "Features" },
  { href: "/downloads", label: "Downloads" },
  { href: "/docs", label: "Docs" },
  { href: "/changelog", label: "Changelog" },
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
        <header className="flex h-16 items-center justify-between border-b border-white/10">
          <Link href="/" className="flex items-center gap-3 font-semibold tracking-tight">
            <img src="/brand/logo.svg" alt="Tarjuman" className="size-8 rounded-lg" />
            <span>Tarjuman</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-[#B8B8CC] md:flex">
            {nav.map((n) => <Link key={n.href} href={n.href} className="hover:text-white transition-colors">{n.label}</Link>)}
          </nav>
          <div className="flex items-center gap-3">
            <a href="https://github.com/sidalikharef/tarjuman" className="hidden sm:inline-flex items-center gap-2 text-sm text-[#B8B8CC] hover:text-white"><Github className="size-4"/>GitHub</a>
            <Link href="/downloads" className="inline-flex items-center gap-2 rounded-md bg-[#8B5CF6] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#7C4FE3] transition-colors">Download</Link>
          </div>
        </header>

        <section className="py-20 md:py-28">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_.9fr] items-end">
            <div className="max-w-3xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-3 py-1 text-xs text-[#D8CCFF]">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                Open source · Local-first · Multilingual
              </div>
              <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl md:text-7xl">
                Every conversation.
                <span className="block text-[#A78BFA]">Every language.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-[#B8B8CC]">
                Tarjuman is an open-source meeting assistant for live transcription, translation, and notes.
                Built for people who work across languages and want control over their data.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/downloads" className="inline-flex items-center gap-2 rounded-md bg-[#8B5CF6] px-5 py-3 text-sm font-medium text-white hover:bg-[#7C4FE3] transition-colors">
                  <Download className="size-4" /> Download
                </Link>
                <a href="https://github.com/sidalikharef/tarjuman" className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-white hover:bg-white/10 transition-colors">
                  <Github className="size-4" /> View on GitHub
                </a>
              </div>
              <p className="mt-4 text-xs text-[#8D8DA5]">Linux-first today. Windows, macOS, Android, and iOS are tracked on the roadmap.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#15162A] p-6 shadow-2xl shadow-black/30">
              <div className="text-sm text-[#A78BFA] mb-2">Designed for real meetings</div>
              <div className="text-2xl font-semibold">Transcript. Translation. Notes.</div>
              <p className="mt-3 text-sm leading-7 text-[#B8B8CC]">A focused desktop workspace that keeps original speech, translated output, and AI notes visible at the same time.</p>
              <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                {[["Live","capture"],["3-panel","workspace"],["Local","engine"]].map(([a,b])=>(
                  <div key={a} className="rounded-xl border border-white/10 bg-[#10111C] p-4"><div className="font-semibold text-white">{a}</div><div className="text-xs text-[#8D8DA5] mt-1">{b}</div></div>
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
            <div className="grid min-h-[460px] md:grid-cols-[240px_1fr_1fr_1fr]">
              <div className="border-r border-[#2A2B42] bg-[#10111C] p-4 hidden md:block">
                <div className="mb-5 flex items-center gap-3"><img src="/brand/logo.svg" alt="" className="size-8 rounded-lg"/><div><div className="text-sm font-medium">Tarjuman</div><div className="text-[11px] text-[#8D8DA5]">Meeting intelligence</div></div></div>
                <div className="mb-4 rounded-lg bg-[#8B5CF6] px-3 py-2 text-sm font-medium text-white">New meeting</div>
                {["Overview","Live meeting","All meetings","Favorites","Folders","Trash"].map((item,i)=>(
                  <div key={item} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${i===0?"bg-[#8B5CF6]/15 text-white border border-[#8B5CF6]/20":"text-[#A8A8BE]"}`}>{item}</div>
                ))}
              </div>
              <div className="border-r border-[#2A2B42] p-5">
                <div className="mb-4 flex items-center justify-between"><div className="text-sm font-medium">Transcript</div><div className="text-xs text-[#8D8DA5]">Original</div></div>
                {[["0:12","Welcome everyone, let's start the product review."],["0:28","We need to confirm the launch date and owners."],["0:54","The Arabic translation should be visible live."]].map(([t,txt])=>(
                  <div key={t} className="mb-3 rounded-xl border border-[#2A2B42] bg-[#17182B] p-3"><div className="text-xs text-[#A78BFA] font-mono mb-1">{t}</div><div className="text-sm text-[#E7E7F2] leading-6">{txt}</div></div>
                ))}
              </div>
              <div className="border-r border-[#2A2B42] p-5">
                <div className="mb-4 flex items-center justify-between"><div className="text-sm font-medium">Translation</div><div className="text-xs text-[#8D8DA5]">English</div></div>
                {[["0:12","Welcome everyone, let's begin the product review."],["0:28","We need to confirm the launch date and owners."],["0:54","The Arabic translation should appear live."]].map(([t,txt])=>(
                  <div key={t} className="mb-3 rounded-xl border border-[#2A2B42] bg-[#17182B] p-3"><div className="text-xs text-[#A78BFA] font-mono mb-1">{t}</div><div className="text-sm text-[#E7E7F2] leading-6">{txt}</div></div>
                ))}
              </div>
              <div className="p-5">
                <div className="mb-4 flex items-center justify-between"><div className="text-sm font-medium">AI Notes</div><div className="text-xs text-[#8D8DA5]">Editable</div></div>
                <div className="rounded-xl border border-[#2A2B42] bg-[#17182B] p-4 text-sm leading-7 text-[#D8D8E8]">
                  <div className="font-medium text-white mb-2">Summary</div>
                  <p>Product review covered launch readiness, owners, and live translation quality.</p>
                  <div className="font-medium text-white mt-4 mb-2">Action items</div>
                  <p>Confirm launch date.</p>
                  <p>Assign owners for translation QA.</p>
                </div>
              </div>
            </div>
            <div className="border-t border-[#2A2B42] bg-[#10111D] px-5 py-4">
              <div className="flex items-center gap-4">
                <div className="size-10 rounded-full bg-[#8B5CF6] flex items-center justify-center text-white"><Mic className="size-4"/></div>
                <div className="flex-1">
                  <div className="h-10 rounded-lg bg-[linear-gradient(90deg,rgba(139,92,246,.15),rgba(139,92,246,.7),rgba(139,92,246,.15))] opacity-80" />
                </div>
                <div className="text-xs text-[#8D8DA5] font-mono">01:24 / 23:08</div>
              </div>
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-[#8D8DA5]">Product preview illustrating the Tarjuman desktop workspace.</p>
        </section>

        <section className="py-20 border-t border-white/10">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#A78BFA]">Features</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Built for real multilingual meetings.</h2>
            <p className="mt-4 text-[#B8B8CC]">Tarjuman brings transcription, translation, and notes into one professional workspace.</p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="rounded-xl border border-white/10 bg-[#15162A]/70 p-6">
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#8B5CF6]/15 text-[#A78BFA]"><f.icon className="size-5"/></div>
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#B8B8CC]">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="py-20 border-t border-white/10 grid gap-10 lg:grid-cols-2 items-start">
          <div>
            <p className="text-sm font-medium text-[#A78BFA]">Privacy</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Local-first by design.</h2>
            <p className="mt-4 text-[#B8B8CC] leading-7">Tarjuman is built so meeting data can stay on your machine. Local models and providers are supported where available, and cloud options are explicit choices — not hidden defaults.</p>
            <ul className="mt-6 space-y-3 text-sm text-[#D8D8E8]">
              {["No fake cloud sync","Explicit provider configuration","Open-source codebase","Local meeting records"].map((t)=>(<li key={t} className="flex items-center gap-2"><Check className="size-4 text-[#A78BFA]"/>{t}</li>))}
            </ul>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#15162A]/70 p-6">
            <div className="text-sm font-medium mb-4">Language support</div>
            <div className="flex flex-wrap gap-2">
              {["English","Arabic","French","Italian","Chinese","Algerian Darija (experimental)"].map(l=>(<span key={l} className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-[#D8D8E8]">{l}</span>))}
            </div>
            <div className="mt-6 border-t border-white/10 pt-4 text-sm text-[#B8B8CC]">RTL interfaces and Arabic-first workflows are a core part of the product.</div>
          </div>
        </section>

        <section className="py-20 border-t border-white/10">
          <div className="rounded-2xl border border-[#8B5CF6]/20 bg-gradient-to-b from-[#8B5CF6]/15 to-transparent p-8 md:p-12 text-center">
            <h2 className="text-3xl font-semibold tracking-tight">Understand every meeting.</h2>
            <p className="mt-3 text-[#B8B8CC]">Download Tarjuman and follow the project on GitHub.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/downloads" className="inline-flex items-center gap-2 rounded-md bg-[#8B5CF6] px-5 py-3 text-sm font-medium text-white hover:bg-[#7C4FE3]">Download</Link>
              <a href="https://github.com/sidalikharef/tarjuman" className="inline-flex items-center gap-2 rounded-md border border-white/15 px-5 py-3 text-sm font-medium hover:bg-white/5">GitHub</a>
            </div>
          </div>
        </section>

        <footer className="border-t border-white/10 py-10 text-sm text-[#9696AE]">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-3 font-medium text-[#F5F5FA]"><img src="/brand/logo.svg" alt="Tarjuman" className="size-7 rounded-lg"/>Tarjuman</div>
              <p className="mt-2">Multilingual meeting assistant. In active development.</p>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {nav.map(n=><Link key={n.href} href={n.href} className="hover:text-white">{n.label}</Link>)}
              <Link href="/privacy" className="hover:text-white">Privacy</Link>
              <Link href="/roadmap" className="hover:text-white">Roadmap</Link>
            </div>
          </div>
          <p className="mt-6 text-xs">© {new Date().getFullYear()} Tarjuman contributors. No fabricated testimonials or performance claims.</p>
        </footer>
      </div>
    </main>
  );
}
