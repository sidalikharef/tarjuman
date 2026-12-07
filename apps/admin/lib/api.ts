export type Session = { access_token: string; refresh_token: string; user_id: string; workspace_id: string; role?: string };
const API = process.env.NEXT_PUBLIC_TARJUMAN_API_BASE?.replace(/\/$/, "") || "https://api-tarjuman.sidalikharef.cc";

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("tarjuman_admin_session");
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}
export function setSession(s: Session | null) {
  if (typeof window === "undefined") return;
  if (!s) localStorage.removeItem("tarjuman_admin_session");
  else localStorage.setItem("tarjuman_admin_session", JSON.stringify(s));
}
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const s = getSession();
  const headers = new Headers(init.headers || {});
  headers.set("Accept", "application/json");
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (s?.access_token) headers.set("Authorization", `Bearer ${s.access_token}`);
  const res = await fetch(`${API}${path}`, { ...init, headers, cache: "no-store" });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    const msg = data?.error?.message || data?.detail || data?.message || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}
export function apiBase() { return API; }
