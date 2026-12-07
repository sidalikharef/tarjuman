import { Platform } from "react-native";
import { TarjumanClient } from "@tarjuman/sdk-js";

export const apiBaseUrl: string =
  process.env.EXPO_PUBLIC_API_URL ??
  (Platform.OS === "android" ? "http://10.0.2.2:8000" : "http://127.0.0.1:8000");

export function api(token?: string | null, apiKey?: string | null): TarjumanClient {
  return new TarjumanClient({
    baseUrl: apiBaseUrl,
    token: token ?? undefined,
    apiKey: apiKey ?? undefined,
  });
}

export type AuthTokens = { access: string; refresh: string };

const REFRESH_PATH = "/v1/auth/refresh";

export async function refreshSession(refresh: string): Promise<{ access_token: string; refresh_token: string }> {
  const res = await fetch(`${apiBaseUrl}${REFRESH_PATH}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refresh }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || `Session expired (${res.status})`);
  }
  return data;
}
