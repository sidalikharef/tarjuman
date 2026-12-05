import Link from "next/link";
import { Github } from "lucide-react";

const nav = [
  { href: "/features", label: "Features" },
  { href: "/downloads", label: "Downloads" },
  { href: "/docs", label: "Docs" },
  { href: "/changelog", label: "Changelog" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/community", label: "Community" },
];

export function SiteShell({ children }: { children: React.ReactNode }) {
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
        {children}
        <footer className="border-t border-white/10 py-10 text-sm text-zinc-500 mt-16">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-2 font-medium text-zinc-200"><span className="flex size-6 items-center justify-center rounded bg-indigo-500 text-[10px] text-white">T</span>Tarjuman</div>
              <p className="mt-2">Open-source multilingual meeting assistant. Apache-2.0.</p>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {nav.map(n=><Link key={n.href} href={n.href} className="hover:text-zinc-200">{n.label}</Link>)}
              <Link href="/privacy" className="hover:text-zinc-200">Privacy</Link>
            </div>
          </div>
          <p className="mt-6 text-xs">© {new Date().getFullYear()} Tarjuman contributors. tarjumanhub.com</p>
        </footer>
      </div>
    </main>
  );
}

export function PageHeader({ eyebrow, title, description }: { eyebrow?: string; title: string; description: string }) {
  return (
    <div className="py-16 md:py-20 border-b border-white/10">
      {eyebrow ? <p className="text-sm font-medium text-indigo-400 mb-3">{eyebrow}</p> : null}
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl max-w-3xl">{title}</h1>
      <p className="mt-4 text-lg text-zinc-400 max-w-2xl leading-8">{description}</p>
    </div>
  );
}
