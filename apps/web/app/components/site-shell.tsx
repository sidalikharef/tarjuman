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
        {children}
        <footer className="border-t border-[#2A2B42] py-10 text-sm text-[#9696AE] mt-16">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-2 font-medium text-[#F5F5FA]"><img src="/brand/logo.svg" alt="Tarjuman" className="size-6 rounded" /><span>Tarjuman</span></div>
              <p className="mt-2">Multilingual meeting assistant. In active development. Coming soon. Free to use at launch.</p>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {nav.map(n=><Link key={n.href} href={n.href} className="hover:text-white">{n.label}</Link>)}
              <Link href="/privacy" className="hover:text-white">Privacy</Link>
            </div>
          </div>
          <p className="mt-6 text-xs">© {new Date().getFullYear()} Tarjuman. Temporary website: tarjuman.sidalikharef.cc.</p>
          <p className="mt-2 text-xs text-[#7E7E96]">Portions of Tarjuman are derived from Cicada by wquguru (Apache-2.0). Tarjuman is a derivative work; Cicada is not affiliated with this release.</p>
        </footer>
      </div>
    </main>
  );
}

export function PageHeader({ eyebrow, title, description }: { eyebrow?: string; title: string; description: string }) {
  return (
    <div className="py-16 md:py-20 border-b border-[#2A2B42]">
      {eyebrow ? <p className="text-sm font-medium text-[#A78BFA] mb-3">{eyebrow}</p> : null}
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl max-w-3xl">{title}</h1>
      <p className="mt-4 text-lg text-[#B8B8CC] max-w-2xl leading-8">{description}</p>
    </div>
  );
}
