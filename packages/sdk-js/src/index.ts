export type TarjumanClientOptions = {
  baseUrl: string;
  apiKey?: string;
  token?: string;
  fetchImpl?: typeof fetch;
};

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

export class TarjumanClient {
  private baseUrl: string;
  private apiKey?: string;
  private token?: string;
  private fetchImpl: typeof fetch;

  constructor(opts: TarjumanClientOptions) {
    this.baseUrl = opts.baseUrl.replace(/\/$/, "");
    this.apiKey = opts.apiKey;
    this.token = opts.token;
    this.fetchImpl = opts.fetchImpl || fetch;
  }

  private headers(extra?: HeadersInit): HeadersInit {
    const h: Record<string, string> = { "Content-Type": "application/json" };
    if (this.apiKey) h["x-api-key"] = this.apiKey;
    if (this.token) h["Authorization"] = `Bearer ${this.token}`;
    return { ...h, ...(extra as any) };
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await this.fetchImpl(`${this.baseUrl}${path}`, { ...init, headers: this.headers(init?.headers) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = (data as any)?.error?.message || `Request failed (${res.status})`;
      throw new Error(msg);
    }
    return data as T;
  }

  health() { return this.request<{ok:boolean;service:string;version:string}>("/health"); }
  languages() { return this.request<Array<{code:string;name:string}>>("/v1/languages"); }
  models() { return this.request<Array<{id:string;kind:string;installed:boolean}>>("/v1/models"); }
  translate(body: TranslateRequest) { return this.request<TranslateResponse>("/v1/translate", { method: "POST", body: JSON.stringify(body) }); }
  createMeeting(body: Partial<Meeting> & {title?:string}) { return this.request<Meeting>("/v1/meetings", { method: "POST", body: JSON.stringify(body) }); }
  listMeetings() { return this.request<Meeting[]>("/v1/meetings"); }
  getMeeting(id: string) { return this.request<Meeting>(`/v1/meetings/${id}`); }
  getTranscript(id: string) { return this.request<any[]>(`/v1/meetings/${id}/transcript`); }
  getNotes(id: string) { return this.request<any[]>(`/v1/meetings/${id}/notes`); }

  async transcribe(file: Blob, params?: {meeting_id?: string; language?: string}) {
    const fd = new FormData();
    fd.append("file", file, "audio.wav");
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
