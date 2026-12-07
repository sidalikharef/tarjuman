"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { localeMeta, locales, type Locale } from "@tarjuman/i18n";

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname() || `/${locale}`;
  const rest = pathname.replace(/^\/[^/]+/, "") || "";
  return (
    <details className="relative text-sm">
      <summary className="list-none cursor-pointer rounded-md border border-[#2A2B42] bg-white/5 px-3 py-2 text-[#D8D8E8] hover:bg-white/10" aria-label="Language">
        <span className="sm:hidden">{locale.toUpperCase()}</span><span className="hidden sm:inline">{localeMeta[locale].nativeName}</span>
      </summary>
      <div className={`absolute ${locale === "ar" ? "left-0" : "right-0"} mt-2 w-44 rounded-xl border border-[#2A2B42] bg-[#15162A] p-1 shadow-xl z-30`}>
        {locales.map((l) => (
          <Link key={l} href={`/${l}${rest}`} className={`block rounded-lg px-3 py-2 hover:bg-white/5 ${l===locale?"text-white bg-white/5":"text-[#B8B8CC]"}`}>
            {localeMeta[l].nativeName}
          </Link>
        ))}
      </div>
    </details>
  );
}
