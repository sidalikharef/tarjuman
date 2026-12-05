import type { EngineEvent, EngineHealth, JsonRpcRequest, JsonRpcResponse, Meeting } from "@tarjuman/types";

export interface EngineTransport {
  request<T = unknown>(method: string, params?: unknown): Promise<T>;
  onEvent(handler: (event: EngineEvent) => void): () => void;
}

/** JSON-RPC over stdio framing helper (newline-delimited JSON). */
export function encodeRequest(id: number, method: string, params?: unknown): string {
  const req: JsonRpcRequest = { jsonrpc: "2.0", id, method, params };
  return JSON.stringify(req) + "\n";
}

export function decodeMessage(line: string): JsonRpcResponse | EngineEvent | null {
  const trimmed = line.trim();
  if (!trimmed) return null;
  return JSON.parse(trimmed) as JsonRpcResponse | EngineEvent;
}

export interface TarjumanEngineClient {
  health(): Promise<EngineHealth>;
  listMeetings(): Promise<Meeting[]>;
}

export function createEngineClient(transport: EngineTransport): TarjumanEngineClient {
  return {
    health: () => transport.request<EngineHealth>("engine.health"),
    listMeetings: () => transport.request<Meeting[]>("meetings.list"),
  };
}
