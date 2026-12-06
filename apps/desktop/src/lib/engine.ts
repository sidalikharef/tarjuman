import type { EngineEvent, EngineHealth, Meeting } from "@tarjuman/types";

type Listener = (event: EngineEvent) => void;

export function isTauriRuntime() {
  return typeof window !== "undefined" && ("__TAURI_INTERNALS__" in window || "__TAURI__" in window);
}

export function isBrowserPreview() {
  return !isTauriRuntime();
}

function isTauri() {
  return isTauriRuntime();
}

class MockEngine {
  private listeners = new Set<Listener>();
  private meetings: Meeting[] = [];
  async status() { return { state: "connected", message: "Browser preview mock engine" }; }
  async restart() { return this.status(); }
  async request<T>(method: string, params?: any): Promise<T> {
    const now = new Date().toISOString();
    const ok = async (v: any) => v as T;
    if (method === "engine.health") return ok({ ok: true, version: "dev-mock", python: "mock", providers: [{id:"local-whisper",name:"Local Whisper",kind:"local",configured:true,available:true}], models: [{id:"whisper-base",kind:"stt",installed:true,size:"142 MB"}], audio: {microphones:[{id:"default-mic",name:"System default microphone",isDefault:true}], systemAudio:[]}} satisfies EngineHealth & {audio:any});
    if (method === "meetings.list") return ok(this.meetings);
    if (method === "meetings.create") { const m: Meeting = { id: crypto.randomUUID(), title: params?.title || "New meeting", description: params?.description, startedAt: now, state: "draft", sourceLanguage: params?.sourceLanguage || "auto", targetLanguage: params?.targetLanguage || "en", summaryLanguage: params?.summaryLanguage || "default", favorite: false }; this.meetings = [m, ...this.meetings]; this.emit({type:"meeting.state", payload:{meetingId:m.id, state:m.state}}); return ok(m); }
    if (method === "meetings.get") return ok(this.meetings.find(m=>m.id===params?.id) || null);
    if (method === "meetings.update") { this.meetings = this.meetings.map(m=>m.id===params?.id?{...m,...params}:m); return ok(this.meetings.find(m=>m.id===params?.id)); }
    if (method === "meetings.start" || method === "meetings.resume") { this.meetings=this.meetings.map(m=>m.id===params?.id?{...m,state:"recording"}:m); this.emit({type:"meeting.state", payload:{meetingId:params?.id,state:"recording"}}); return ok(this.meetings.find(m=>m.id===params?.id)); }
    if (method === "meetings.pause") { this.meetings=this.meetings.map(m=>m.id===params?.id?{...m,state:"paused"}:m); this.emit({type:"meeting.state", payload:{meetingId:params?.id,state:"paused"}}); return ok(this.meetings.find(m=>m.id===params?.id)); }
    if (method === "meetings.stop") { this.meetings=this.meetings.map(m=>m.id===params?.id?{...m,state:"completed",endedAt:new Date().toISOString()}:m); this.emit({type:"meeting.state", payload:{meetingId:params?.id,state:"completed"}}); return ok(this.meetings.find(m=>m.id===params?.id)); }
    if (method === "meetings.trash") { this.meetings=this.meetings.map(m=>m.id===params?.id?{...m,deleted:true}:m); return ok({ok:true}); }
    if (method === "meetings.restore") { this.meetings=this.meetings.map(m=>m.id===params?.id?{...m,deleted:false}:m); return ok({ok:true}); }
    if (method === "meetings.delete") { this.meetings=this.meetings.filter(m=>m.id!==params?.id); return ok({ok:true}); }
    if (method === "settings.get") return ok({theme:"system", language:"en", providerMode:"local"});
    if (method === "settings.update") return ok({theme:"system", language:"en", providerMode:"local", ...params});
    if (method === "providers.status") return ok((await this.request<any>("engine.health")).providers);
    if (method === "models.list") return ok((await this.request<any>("engine.health")).models);
    if (method === "audio.devices") return ok((await this.request<any>("engine.health")).audio);
    throw new Error(`Unknown mock method: ${method}`);
  }
  onEvent(handler: Listener) { this.listeners.add(handler); return () => this.listeners.delete(handler); }
  private emit(e: EngineEvent) { this.listeners.forEach(l=>l(e)); }
}

export type EngineRuntimeStatus = { state: string; message?: string; python?: string; engine_src?: string; pid?: number };

class TauriEngine {
  private listeners = new Set<Listener>();
  async request<T>(method: string, params?: unknown): Promise<T> {
    const { invoke } = await import("@tauri-apps/api/core");
    return await invoke<T>("engine_request", { method, params });
  }
  async status(): Promise<EngineRuntimeStatus> {
    const { invoke } = await import("@tauri-apps/api/core");
    return await invoke<EngineRuntimeStatus>("engine_status");
  }
  async restart(): Promise<EngineRuntimeStatus> {
    const { invoke } = await import("@tauri-apps/api/core");
    return await invoke<EngineRuntimeStatus>("engine_restart");
  }
  onEvent(handler: Listener) {
    this.listeners.add(handler);
    let unlisten: (()=>void) | undefined;
    import("@tauri-apps/api/event").then(({ listen }) => {
      listen<EngineEvent>("engine-event", (e) => handler(e.payload)).then((u)=>{ unlisten=u; });
    }).catch(()=>{});
    return () => { this.listeners.delete(handler); unlisten?.(); };
  }
}

export const engine = isTauri() ? new TauriEngine() : new MockEngine();
export type EngineClient = typeof engine;
