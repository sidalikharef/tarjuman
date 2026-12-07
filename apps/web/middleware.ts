import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const locales = ["en", "fr", "ar", "it", "zh-cn"] as const;
const defaultLocale = "en";
const cookieName = "tarjuman-locale";

function pickLocale(req: NextRequest): string {
  const cookie = req.cookies.get(cookieName)?.value?.toLowerCase();
  if (cookie && (locales as readonly string[]).includes(cookie)) return cookie === "zh-cn" ? "zh-CN" : cookie;
  const header = req.headers.get("accept-language") ?? "";
  for (const part of header.split(",")) {
    const tag = part.split(";")[0]?.trim().toLowerCase();
    if (!tag) continue;
    if (tag.startsWith("fr")) return "fr";
    if (tag.startsWith("ar")) return "ar";
    if (tag.startsWith("it")) return "it";
    if (tag.startsWith("zh")) return "zh-CN";
    if (tag.startsWith("en")) return "en";
  }
  return defaultLocale;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/_next") || pathname.startsWith("/api") || pathname.includes(".") ) return NextResponse.next();
  const segment = pathname.split("/")[1]?.toLowerCase();
  const hasLocale = (locales as readonly string[]).includes(segment);
  if (hasLocale) {
    const res = NextResponse.next();
    const normalized = segment === "zh-cn" ? "zh-CN" : segment;
    res.cookies.set(cookieName, normalized, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    // normalize /zh-cn casing in URL path
    if (segment === "zh-cn") return NextResponse.next();
    return res;
  }
  // legacy non-locale path -> prefix with detected locale
  const locale = pickLocale(req);
  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  const res = NextResponse.redirect(url);
  res.cookies.set(cookieName, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return res;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.svg|brand/).*)"] };
