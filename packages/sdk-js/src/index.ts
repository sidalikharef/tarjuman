export type TarjumanClientOptions = {
  baseUrl: string;
  apiKey?: string;
  token?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
};

export class TarjumanApiError extends Error {
  status: number;
  code?: number;
  requestId?: string;

  constructor(message: string, status: number, code?: number, requestId?: string) {
    super(message);
    this.name = "TarjumanApiError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

export type TranslateRequest = {
  text: string;
  source_language?: string;
  target_language: string;
  meeting_id?: string;
};

export type TranslateResponse = {
  text: string;
  source_language: string;
  target_language: string;
  provider: string;
};

export type Meeting = {
  id: string;
  title: string;
  description: string;
  state: string;
  source_language: string;
  target_language: string;
  summary_language: string;
  folder: string;
  tags: string[];
  favorite: boolean;
  duration_seconds: number;
  created_at: string;
  updated_at: string;
};

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  email_verified: boolean;
  is_active: boolean;
};

export type AuthTokens = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  workspace_id: string;
  user_id: string;
};

export class TarjumanClient {
  private baseUrl: string;
  private apiKey?: string;
  private token?: string;
  private fetchImpl: typeof fetch;
  private timeoutMs: number;

  constructor(opts: TarjumanClientOptions) {
    this.baseUrl = opts.baseUrl.replace(/\/$/, "");
    this.apiKey = opts.apiKey;
    this.token = opts.token;
    this.timeoutMs = opts.timeoutMs ?? 60000;
    this.fetchImpl = opts.fetchImpl || fetch;
  }

  private headers(extra?: HeadersInit): HeadersInit {
    const h: Record<string, string> = { "Content-Type": "application/json" };
    if (this.apiKey) h["x-api-key"] = this.apiKey;
    if (this.token) h["Authorization"] = `Bearer ${this.token}`;
    return { ...h, ...(extra as any) };
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const res = await this.fetchImpl(`${this.baseUrl}${path}`, { ...init, headers: this.headers(init?.headers), signal: controller.signal });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = (data as any)?.error ?? {};
        throw new TarjumanApiError(err.message || `Request failed (${res.status})`, res.status, err.code, err.request_id);
      }
      return data as T;
    } finally {
      clearTimeout(timer);
    }
  }

  health() { return this.request<{ok:boolean;service:string;version:string}>("/health"); }
  languages() { return this.request<Array<{code:string;name:string}>>("/v1/languages"); }
  models() { return this.request<Array<{id:string;kind:string;installed:boolean}>>("/v1/models"); }
  translate(body: TranslateRequest) { return this.request<TranslateResponse>("/v1/translate", { method: "POST", body: JSON.stringify(body) }); }
  summarize(body: { meeting_id?: string; text?: string; language?: string }) { return this.request<{ meeting_id: string | null; summary: string; action_items: string[] }>("/v1/summarize", { method: "POST", body: JSON.stringify(body) }); }
  enqueueJob(body: { kind: "translate" | "transcribe" | "summarize" | "audio" | "batch"; meeting_id?: string; input?: Record<string, unknown>; idempotency_key?: string }) { return this.request<{ id: string; kind: string; status: string; progress: number }>("/v1/jobs", { method: "POST", body: JSON.stringify(body) }); }
  cancelJob(id: string) { return this.request<{ id: string; status: string }>(`/v1/jobs/${id}/cancel`, { method: "POST" }); }
  getJob(id: string) { return this.request<{ id: string; kind: string; status: string; meeting_id: string | null; input: Record<string, unknown>; output: Record<string, unknown>; error: string }>(`/v1/jobs/${id}`); }
  register(body: { email: string; password: string; name?: string; workspace_name?: string }) { return this.request<{ user: AuthUser; tokens: AuthTokens }>("/v1/auth/register", { method: "POST", body: JSON.stringify(body) }); }
  login(body: { email: string; password: string; workspace_slug?: string }) { return this.request<AuthTokens>("/v1/auth/login", { method: "POST", body: JSON.stringify(body) }); }
  me() { return this.request<{ user: AuthUser | null; workspace_id: string; role: string }>("/v1/auth/me"); }
  logout(refresh_token: string) { return this.request<{ ok: boolean }>("/v1/auth/logout", { method: "POST", body: JSON.stringify({ refresh_token }) }); }
  createApiKey(body: { name?: string; scopes?: string }) { return this.request<{ id: string; name: string; scopes: string; key: string }>("/v1/api-keys", { method: "POST", body: JSON.stringify(body) }); }
  listApiKeys() { return this.request<Array<{ id: string; name: string; scopes: string; active: boolean }>>("/v1/api-keys"); }
  revokeApiKey(id: string) { return this.request<{ ok: boolean }>(`/v1/api-keys/${id}`, { method: "DELETE" }); }
  updateMeeting(id: string, body: Partial<Meeting>) { return this.request<Meeting>(`/v1/meetings/${id}`, { method: "PATCH", body: JSON.stringify(body) }); }
  deleteMeeting(id: string) { return this.request<{ ok: boolean }>(`/v1/meetings/${id}`, { method: "DELETE" }); }
  createMeeting(body: Partial<Meeting> & {title?:string}) { return this.request<Meeting>("/v1/meetings", { method: "POST", body: JSON.stringify(body) }); }
  listMeetings() { return this.request<Meeting[]>("/v1/meetings"); }
  getMeeting(id: string) { return this.request<Meeting>(`/v1/meetings/${id}`); }
  getTranscript(id: string) { return this.request<any[]>(`/v1/meetings/${id}/transcript`); }
  getNotes(id: string) { return this.request<any[]>(`/v1/meetings/${id}/notes`); }

  async transcribe(file: Blob | { uri: string; name: string; type: string }, params?: {meeting_id?: string; language?: string}) {
    const fd = new FormData();
    if (typeof file === "object" && "uri" in file) {
      fd.append("file", file as unknown as Blob);
    } else {
      fd.append("file", file as Blob, "audio.wav");
    }
    if (params?.meeting_id) fd.append("meeting_id", params.meeting_id);
    if (params?.language) fd.append("language", params.language);
    const h: Record<string,string> = {};
    if (this.apiKey) h["x-api-key"] = this.apiKey;
    if (this.token) h["Authorization"] = `Bearer ${this.token}`;
    const res = await this.fetchImpl(`${this.baseUrl}/v1/transcribe`, { method: "POST", body: fd, headers: h });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((data as any)?.error?.message || `Request failed (${res.status})`);
    return data;
  }
}
