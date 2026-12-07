import type { LocalMeeting, QueueItem } from "./db-types";

export type { LocalMeeting, QueueItem } from "./db-types";

function read<T>(key: string): T[] {
  if (typeof localStorage === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(key) ?? "[]") as T[];
  } catch {
    return [];
  }
}

function write(key: string, value: unknown): void {
  if (typeof localStorage !== "undefined") localStorage.setItem(key, JSON.stringify(value));
}

export async function initDb(): Promise<void> {}

export async function saveMeeting(m: LocalMeeting): Promise<void> {
  write("tarjuman.meetings", [m, ...read<LocalMeeting>("tarjuman.meetings").filter((x) => x.id !== m.id)]);
}

export async function listMeetings(): Promise<LocalMeeting[]> {
  return read<LocalMeeting>("tarjuman.meetings");
}

export async function getMeeting(id: string): Promise<LocalMeeting | null> {
  return read<LocalMeeting>("tarjuman.meetings").find((m) => m.id === id) ?? null;
}

export async function deleteMeeting(id: string): Promise<void> {
  write("tarjuman.meetings", read<LocalMeeting>("tarjuman.meetings").filter((m) => m.id !== id));
  write("tarjuman.queue", read<QueueItem>("tarjuman.queue").filter((q) => q.meeting_id !== id));
}

export async function enqueueUpload(item: QueueItem): Promise<void> {
  write("tarjuman.queue", [item, ...read<QueueItem>("tarjuman.queue").filter((q) => q.id !== item.id)]);
}

export async function listQueue(): Promise<QueueItem[]> {
  return read<QueueItem>("tarjuman.queue");
}

export async function updateQueueItem(id: string, attempts: number, lastError: string | null): Promise<void> {
  write("tarjuman.queue", read<QueueItem>("tarjuman.queue").map((q) => (q.id === id ? { ...q, attempts, last_error: lastError } : q)));
}

export async function removeQueueItem(id: string): Promise<void> {
  write("tarjuman.queue", read<QueueItem>("tarjuman.queue").filter((q) => q.id !== id));
}
