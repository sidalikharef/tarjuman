import { Directory, File, Paths } from "expo-file-system";
import { Platform } from "react-native";
import { api } from "./api";
import { enqueueUpload, listQueue, removeQueueItem, saveMeeting, updateQueueItem, type LocalMeeting, type QueueItem } from "./db";

export function recordingsDir(): Directory {
  return new Directory(Paths.document, "recordings");
}

export async function persistRecording(sourceUri: string, meetingId: string): Promise<string> {
  if (Platform.OS === "web") return sourceUri;
  const dir = recordingsDir();
  if (!dir.exists) dir.create({ intermediates: true });
  const source = new File(sourceUri);
  const target = new File(dir, `${meetingId}.m4a`);
  await source.move(target);
  return target.uri;
}

export async function deleteRecording(uri: string | null): Promise<void> {
  if (!uri || Platform.OS === "web") return;
  const file = new File(uri);
  if (file.exists) file.delete();
}

export async function queueMeetingUpload(meeting: LocalMeeting, uri: string): Promise<void> {
  await saveMeeting({ ...meeting, local_uri: uri });
  await enqueueUpload({
    id: `${meeting.id}-${Date.now()}`,
    meeting_id: meeting.id,
    uri,
    attempts: 0,
    last_error: null,
    created_at: new Date().toISOString(),
  });
}

const MAX_ATTEMPTS = 3;

export type UploadResult = { id: string; ok: boolean; error?: string };

export async function processUploadQueue(
  token: string,
  meeting: LocalMeeting,
  onProgress?: (done: number, total: number) => void,
): Promise<UploadResult[]> {
  const items = (await listQueue()).filter((q) => q.meeting_id === meeting.id);
  const results: UploadResult[] = [];
  let done = 0;
  for (const item of items) {
    done += 1;
    onProgress?.(done, items.length);
    try {
      const client = api(token);
      let serverId = meeting.server_id;
      if (!serverId) {
        const created = await client.createMeeting({
          title: meeting.title,
          source_language: meeting.source_language,
          target_language: meeting.target_language,
        });
        serverId = created.id;
        await saveMeeting({ ...meeting, server_id: serverId, state: "processing" });
      }
      const file = new File(item.uri);
      const uploaded = await client.transcribe(
        Platform.OS === "web"
          ? new Blob([await file.bytes()], { type: "audio/mp4" })
          : { uri: item.uri, name: "recording.m4a", type: "audio/mp4" },
        { meeting_id: serverId },
      );
      const text = (uploaded as { text?: string }).text ?? "";
      if (text) {
        await client.translate({ text, source_language: meeting.source_language, target_language: meeting.target_language, meeting_id: serverId });
      }
      await client.summarize({ meeting_id: serverId });
      await saveMeeting({ ...meeting, server_id: serverId, state: "completed" });
      await removeQueueItem(item.id);
      results.push({ id: item.id, ok: true });
    } catch (e) {
      const error = e instanceof Error ? e.message : String(e);
      const attempts = item.attempts + 1;
      await updateQueueItem(item.id, attempts, error);
      results.push({ id: item.id, ok: false, error });
      if (attempts >= MAX_ATTEMPTS) {
        await saveMeeting({ ...meeting, state: "failed" });
      }
    }
  }
  return results;
}

export async function retryQueueItem(item: QueueItem): Promise<void> {
  await updateQueueItem(item.id, 0, null);
}
