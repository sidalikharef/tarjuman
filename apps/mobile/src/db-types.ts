export type LocalMeeting = {
  id: string;
  server_id: string | null;
  title: string;
  state: string;
  source_language: string;
  target_language: string;
  created_at: string;
  duration_ms: number;
  local_uri: string | null;
  consent: number;
};

export type QueueItem = {
  id: string;
  meeting_id: string;
  uri: string;
  attempts: number;
  last_error: string | null;
  created_at: string;
};
