import Link from "next/link";
import { ArrowRight, AudioLines, Globe, Lock, Mic, Sparkles, Github, Download, Check, Languages, FileText, Shield } from "lucide-react";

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
    <main className="min-h-screen bg-[#09090b] text-zinc-50">
      <div className="mx-auto max-w-7xl px-6">
        <header className="flex h-16 items-center justify-between border-b border-white/10">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="flex size-7 items-center justify-center rounded-md bg-indigo-500 text-sm text-white">T</span>
            Tarjuman
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-zinc-400 md:flex">
            {nav.map((n) => <Link key={n.href} href={n.href} className="hover:text-zinc-100 transition-colors">{n.label}</Link>)}
          </nav>
          <div className="flex items-center gap-3">
            <a href="https://github.com/sidalikharef/tarjuman" className="hidden sm:inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-100"><Github className="size-4"/>GitHub</a>
            <Link href="/downloads" className="inline-flex items-center gap-2 rounded-md bg-indigo-500 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-400 transition-colors">Download</Link>
          </div>
        </header>

        <section className="py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              Open source · Local-first · Multilingual
            </div>
            <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl md:text-7xl">
              Every conversation.
              <span className="block text-zinc-400">Every language.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-400">
              Tarjuman is an open-source meeting assistant for live transcription, translation, and notes.
              Built for people who work across languages and want control over their data.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/downloads" className="inline-flex items-center gap-2 rounded-md bg-indigo-500 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-400 transition-colors">
                <Download className="size-4" /> Download
              </Link>
              <a href="https://github.com/sidalikharef/tarjuman" className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-zinc-100 hover:bg-white/10 transition-colors">
                <Github className="size-4" /> View on GitHub
              </a>
            </div>
            <p className="mt-4 text-xs text-zinc-500">Linux-first today. Windows, macOS, Android, and iOS are tracked on the roadmap.</p>
          </div>
        </section>

        <section className="pb-8">
          <div className="overflow-hidden rounded-xl border border-white/10 bg-zinc-900/60 shadow-2xl shadow-black/40">
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
              <div className="flex gap-1.5"><span className="size-3 rounded-full bg-white/10"/><span className="size-3 rounded-full bg-white/10"/><span className="size-3 rounded-full bg-white/10"/></div>
              <div className="mx-auto text-xs text-zinc-500">Tarjuman Desktop</div>
            </div>
            <div className="grid min-h-[420px] md:grid-cols-[220px_1fr]">
              <div className="border-r border-white/10 bg-zinc-950/40 p-4 hidden md:block">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium"><span className="flex size-6 items-center justify-center rounded bg-indigo-500 text-[10px]">T</span>Tarjuman</div>
                <div className="mb-4 rounded-md bg-indigo-500 px-3 py-2 text-sm font-medium">New meeting</div>
                {["Overview","Live meeting","All meetings","Favorites","Folders","Trash"].map((item,i)=>(
                  <div key={item} className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${i===0?"bg-white/8 text-zinc-100":"text-zinc-400"}`}>{item}</div>
                ))}
              </div>
              <div className="p-6 md:p-8">
                <div className="mb-6">
                  <div className="text-sm text-zinc-500">Workspace / Overview</div>
                  <h2 className="mt-1 text-2xl font-semibold">Overview</h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[["Total meetings","12"],["Recorded duration","3h 24m"],["Completed","9"],["Engine","Connected"]].map(([label,value])=>(
                    <div key={label} className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                      <div className="text-xs text-zinc-500">{label}</div>
                      <div className="mt-2 text-2xl font-semibold">{value}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-lg border border-white/10 bg-white/[0.03] p-4">
                  <div className="mb-3 flex items-center justify-between"><div className="text-sm font-medium">Recent meetings</div><div className="text-xs text-zinc-500">Local records</div></div>
                  {["Product sync","Client interview","Research debrief"].map((name,i)=>(
                    <div key={name} className="flex items-center justify-between border-t border-white/5 py-3 text-sm first:border-t-0">
                      <span>{name}</span>
                      <span className="text-zinc-500">{["Completed","Completed","Draft"][i]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-zinc-500">Product preview illustrating the Tarjuman desktop workspace.</p>
        </section>

        <section className="py-20 border-t border-white/10">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-indigo-400">Features</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Built for real multilingual meetings.</h2>
            <p className="mt-4 text-zinc-400">Tarjuman brings transcription, translation, and notes into one professional workspace.</p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="rounded-xl border border-white/10 bg-white/[0.02] p-6">
                <div className="flex size-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400"><f.icon className="size-5"/></div>
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="py-20 border-t border-white/10 grid gap-10 lg:grid-cols-2 items-start">
          <div>
            <p className="text-sm font-medium text-indigo-400">Privacy</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Local-first by design.</h2>
            <p className="mt-4 text-zinc-400 leading-7">Tarjuman is built so meeting data can stay on your machine. Local models and providers are supported where available, and cloud options are explicit choices — not hidden defaults.</p>
            <ul className="mt-6 space-y-3 text-sm text-zinc-300">
              {["No fake cloud sync","Explicit provider configuration","Open-source codebase","Local meeting records"].map((t)=>(<li key={t} className="flex items-center gap-2"><Check className="size-4 text-indigo-400"/>{t}</li>))}
            </ul>
          </div>
          <div className="rounded-xl border border-white/10 bg-zinc-900/40 p-6">
            <div className="text-sm font-medium mb-4">Language support</div>
            <div className="flex flex-wrap gap-2">
              {["English","Arabic","French","Italian","Chinese","Algerian Darija (experimental)"].map(l=>(<span key={l} className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-zinc-300">{l}</span>))}
            </div>
            <div className="mt-6 border-t border-white/10 pt-4 text-sm text-zinc-400">RTL interfaces and Arabic-first workflows are a core part of the product.</div>
          </div>
        </section>

        <section className="py-20 border-t border-white/10">
          <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-indigo-500/10 to-transparent p-8 md:p-12 text-center">
            <h2 className="text-3xl font-semibold tracking-tight">Understand every meeting.</h2>
            <p className="mt-3 text-zinc-400">Download Tarjuman and follow the project on GitHub.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/downloads" className="inline-flex items-center gap-2 rounded-md bg-indigo-500 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-400">Download</Link>
              <a href="https://github.com/sidalikharef/tarjuman" className="inline-flex items-center gap-2 rounded-md border border-white/15 px-5 py-3 text-sm font-medium hover:bg-white/5">GitHub</a>
            </div>
          </div>
        </section>

        <footer className="border-t border-white/10 py-10 text-sm text-zinc-500">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-2 font-medium text-zinc-200"><span className="flex size-6 items-center justify-center rounded bg-indigo-500 text-[10px] text-white">T</span>Tarjuman</div>
              <p className="mt-2">Open-source multilingual meeting assistant. Apache-2.0.</p>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {nav.map(n=><Link key={n.href} href={n.href} className="hover:text-zinc-200">{n.label}</Link>)}
              <Link href="/privacy" className="hover:text-zinc-200">Privacy</Link>
              <Link href="/roadmap" className="hover:text-zinc-200">Roadmap</Link>
            </div>
          </div>
          <p className="mt-6 text-xs">© {new Date().getFullYear()} Tarjuman contributors. No fabricated testimonials or performance claims.</p>
        </footer>
      </div>
    </main>
  );
}
