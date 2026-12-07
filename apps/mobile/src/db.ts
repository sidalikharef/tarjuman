import { Platform } from "react-native";
import * as SQLite from "expo-sqlite";

import type { LocalMeeting, QueueItem } from "./db-types";
export type { LocalMeeting, QueueItem } from "./db-types";

const isWeb = Platform.OS === "web";
let db: SQLite.SQLiteDatabase | null = null;

export async function initDb(): Promise<void> {
  if (isWeb) return;
  if (db) return;
  db = await SQLite.openDatabaseAsync("tarjuman.db");
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS meetings (
      id TEXT PRIMARY KEY,
      server_id TEXT,
      title TEXT NOT NULL,
      state TEXT NOT NULL,
      source_language TEXT NOT NULL,
      target_language TEXT NOT NULL,
      created_at TEXT NOT NULL,
      duration_ms INTEGER NOT NULL DEFAULT 0,
      local_uri TEXT,
      consent INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS upload_queue (
      id TEXT PRIMARY KEY,
      meeting_id TEXT NOT NULL,
      uri TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      last_error TEXT,
      created_at TEXT NOT NULL
    );
  `);
}

function webMeetings(): LocalMeeting[] {
  if (typeof localStorage === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem("tarjuman.meetings") ?? "[]") as LocalMeeting[];
  } catch {
    return [];
  }
}

function webQueue(): QueueItem[] {
  if (typeof localStorage === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem("tarjuman.queue") ?? "[]") as QueueItem[];
  } catch {
    return [];
  }
}

function writeWeb(key: string, value: unknown): void {
  if (typeof localStorage !== "undefined") localStorage.setItem(key, JSON.stringify(value));
}

export async function saveMeeting(m: LocalMeeting): Promise<void> {
  if (isWeb) {
    const rows = webMeetings().filter((x) => x.id !== m.id);
    writeWeb("tarjuman.meetings", [m, ...rows]);
    return;
  }
  await initDb();
  await db!.runAsync(
    `INSERT INTO meetings (id, server_id, title, state, source_language, target_language, created_at, duration_ms, local_uri, consent)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET server_id=excluded.server_id, title=excluded.title, state=excluded.state,
       duration_ms=excluded.duration_ms, local_uri=excluded.local_uri, consent=excluded.consent`,
    m.id, m.server_id, m.title, m.state, m.source_language, m.target_language, m.created_at, m.duration_ms, m.local_uri, m.consent,
  );
}

export async function listMeetings(): Promise<LocalMeeting[]> {
  if (isWeb) return webMeetings();
  await initDb();
  return db!.getAllAsync<LocalMeeting>("SELECT * FROM meetings ORDER BY created_at DESC");
}

export async function getMeeting(id: string): Promise<LocalMeeting | null> {
  if (isWeb) return webMeetings().find((m) => m.id === id) ?? null;
  await initDb();
  return db!.getFirstAsync<LocalMeeting>("SELECT * FROM meetings WHERE id = ?", id);
}

export async function deleteMeeting(id: string): Promise<void> {
  if (isWeb) {
    writeWeb("tarjuman.meetings", webMeetings().filter((m) => m.id !== id));
    writeWeb("tarjuman.queue", webQueue().filter((q) => q.meeting_id !== id));
    return;
  }
  await initDb();
  await db!.runAsync("DELETE FROM meetings WHERE id = ?", id);
  await db!.runAsync("DELETE FROM upload_queue WHERE meeting_id = ?", id);
}

export async function enqueueUpload(item: QueueItem): Promise<void> {
  if (isWeb) {
    writeWeb("tarjuman.queue", [item, ...webQueue().filter((q) => q.id !== item.id)]);
    return;
  }
  await initDb();
  await db!.runAsync(
    "INSERT INTO upload_queue (id, meeting_id, uri, attempts, last_error, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    item.id, item.meeting_id, item.uri, item.attempts, item.last_error, item.created_at,
  );
}

export async function listQueue(): Promise<QueueItem[]> {
  if (isWeb) return webQueue();
  await initDb();
  return db!.getAllAsync<QueueItem>("SELECT * FROM upload_queue ORDER BY created_at ASC");
}

export async function updateQueueItem(id: string, attempts: number, lastError: string | null): Promise<void> {
  if (isWeb) {
    writeWeb("tarjuman.queue", webQueue().map((q) => (q.id === id ? { ...q, attempts, last_error: lastError } : q)));
    return;
  }
  await initDb();
  await db!.runAsync("UPDATE upload_queue SET attempts = ?, last_error = ? WHERE id = ?", attempts, lastError, id);
}

export async function removeQueueItem(id: string): Promise<void> {
  if (isWeb) {
    writeWeb("tarjuman.queue", webQueue().filter((q) => q.id !== id));
    return;
  }
  await initDb();
  await db!.runAsync("DELETE FROM upload_queue WHERE id = ?", id);
}
