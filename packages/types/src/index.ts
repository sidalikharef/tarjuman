export type MeetingState =
  | "draft"
  | "recording"
  | "paused"
  | "processing"
  | "completed"
  | "interrupted"
  | "failed";

export type LanguageCode = string;

export interface Meeting {
  id: string;
  title: string;
  description?: string;
  startedAt: string;
  endedAt?: string | null;
  state: MeetingState;
  sourceLanguage: LanguageCode | "auto";
  targetLanguage: LanguageCode;
  summaryLanguage: LanguageCode | "default" | "source";
  folder?: string;
  tags?: string[];
  favorite?: boolean;
  deleted?: boolean;
  hasAudio?: boolean;
  duration?: number;
  lineCount?: number;
  updatedAt?: string;
}

export interface TranscriptSegment {
  id: string;
  meetingId: string;
  t: number;
  speaker: "me" | "them" | string;
  src: string;
  dst?: string | null;
  srcLang?: string;
  dstLang?: string;
}

export interface EngineHealth {
  ok: boolean;
  version: string;
  python: string;
  providers: ProviderStatus[];
  models: ModelStatus[];
}

export interface ProviderStatus {
  id: string;
  name: string;
  kind: "local" | "cloud" | "hybrid";
  configured: boolean;
  available: boolean;
  note?: string;
}

export interface ModelStatus {
  id: string;
  kind: "stt" | "translation" | "tts";
  installed: boolean;
  size?: string;
  languages?: string[];
}

export type EngineEvent =
  | { type: "engine.ready"; payload: EngineHealth }
  | { type: "engine.health"; payload: EngineHealth }
  | { type: "meeting.state"; payload: { meetingId: string; state: MeetingState } }
  | { type: "transcript.segment"; payload: TranscriptSegment }
  | { type: "translation.completed"; payload: { meetingId: string; segmentId: string; dst: string } }
  | { type: "audio.level"; payload: { meetingId: string; level: number; peak: number } }
  | { type: "notes.updated"; payload: { meetingId: string } }
  | { type: "recording.finalized"; payload: { meetingId: string; audioPath?: string } }
  | { type: "model.download.progress"; payload: { modelId: string; progress: number; status: string } }
  | { type: "provider.error"; payload: { providerId?: string; message: string } }
  | { type: "session.error"; payload: { meetingId?: string; message: string } };

export interface JsonRpcRequest<T = unknown> {
  jsonrpc: "2.0";
  id: string | number;
  method: string;
  params?: T;
}

export interface JsonRpcResponse<T = unknown> {
  jsonrpc: "2.0";
  id: string | number;
  result?: T;
  error?: { code: number; message: string; data?: unknown };
}
