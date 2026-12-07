import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { ArrowLeft, Languages, Pause, Play, Sparkles } from "lucide-react-native";
import { Screen, Card, Title, Subtitle, Button, Pill, EmptyState, Label } from "../../src/ui";
import { useTheme, spacing } from "../../src/theme";
import { useAuth } from "../../src/auth";
import { api } from "../../src/api";
import { getMeeting } from "../../src/db";
import { useI18n } from "../../src/i18n";

export default function MeetingDetails() {
  const { t, locale, rtl } = useI18n();
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const router = useRouter();
  const access = useAuth((s) => s.access);

  const local = useQuery({ queryKey: ["local-meeting", id], queryFn: () => getMeeting(id) });
  const isServer = Boolean(id) && !id.startsWith("local-");

  const remote = useQuery({
    queryKey: ["meeting", id, access],
    queryFn: () => api(access).getMeeting(id),
    enabled: Boolean(access && isServer),
  });
  const transcript = useQuery({
    queryKey: ["transcript", id, access],
    queryFn: () => api(access).getTranscript(id),
    enabled: Boolean(access && isServer),
  });
  const notes = useQuery({
    queryKey: ["notes", id, access],
    queryFn: () => api(access).getNotes(id),
    enabled: Boolean(access && isServer),
  });

  const uri = local.data?.local_uri ?? null;
  const player = useAudioPlayer(uri ?? undefined);
  const playerStatus = useAudioPlayerStatus(player);
  const [translated, setTranslated] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (uri) player.replace(uri);
  }, [uri]);

  async function translateSegment(segmentId: string, text: string) {
    if (!access) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api(access).translate({
        text,
        source_language: remote.data?.source_language ?? "auto",
        target_language: remote.data?.target_language ?? "ar",
        meeting_id: isServer ? id : undefined,
      });
      setTranslated((prev) => ({ ...prev, [segmentId]: res.text }));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function generateNotes() {
    if (!access || !isServer) return;
    setBusy(true);
    setError(null);
    try {
      await api(access).summarize({ meeting_id: id });
      notes.refetch();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  const title = remote.data?.title ?? local.data?.title ?? t("details");

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Pressable onPress={() => router.back()} style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <ArrowLeft color={theme.muted} size={18} />
          <Text style={{ color: theme.muted }}>{t("meetings")}</Text>
        </Pressable>

        <View style={{ gap: spacing.xs }}>
          <Title>{title}</Title>
          <Subtitle>
            {remote.data ? `${remote.data.source_language} → ${remote.data.target_language} · ${remote.data.state}` : t("savedLocally")}
          </Subtitle>
        </View>

        {error ? <Text style={{ color: theme.recording }}>{error}</Text> : null}

        <Card style={{ gap: spacing.md }}>
          <Label>{t("playback")}</Label>
          {uri ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
              <Pressable
                onPress={() => (playerStatus.playing ? player.pause() : player.play())}
                style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: theme.primary, alignItems: "center", justifyContent: "center" }}
              >
                {playerStatus.playing ? <Pause color="#FFFFFF" size={20} /> : <Play color="#FFFFFF" size={20} />}
              </Pressable>
              <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: theme.elevated, overflow: "hidden" }}>
                <View
                  style={{
                    height: 6,
                    backgroundColor: theme.accent,
                    width: `${playerStatus.duration ? Math.min(100, (playerStatus.currentTime / playerStatus.duration) * 100) : 0}%`,
                  }}
                />
              </View>
              <Text style={{ color: theme.muted, fontSize: 12, fontVariant: ["tabular-nums"] }}>
                {Math.floor(playerStatus.currentTime)}s
              </Text>
            </View>
          ) : (
            <Text style={{ color: theme.muted }}>{t("noTranscript")}</Text>
          )}
        </Card>

        <View style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ color: theme.text, fontWeight: "800", fontSize: 17 }}>{t("transcript")}</Text>
            <Pill color={theme.accent}>{transcript.data?.length ?? 0}</Pill>
          </View>
          {(transcript.data ?? []).length === 0 ? (
            <EmptyState title={t("noTranscript")} />
          ) : (
            (transcript.data ?? []).map((s) => (
              <Card key={s.id} style={{ gap: spacing.xs }}>
                <Text style={{ color: theme.muted, fontSize: 11 }}>{s.speaker} · {Math.floor(s.t)}s</Text>
                <Text style={{ color: theme.text }}>{s.src}</Text>
                {translated[s.id] ? <Text style={{ color: theme.accent }}>{translated[s.id]}</Text> : null}
                <Pressable
                  onPress={() => translateSegment(s.id, s.src)}
                  style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs, alignSelf: "flex-start", marginTop: 4 }}
                >
                  <Languages color={theme.accent} size={14} />
                  <Text style={{ color: theme.accent, fontSize: 12, fontWeight: "600" }}>{t("translate")}</Text>
                </Pressable>
              </Card>
            ))
          )}
        </View>

        <View style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ color: theme.text, fontWeight: "800", fontSize: 17 }}>{t("notes")}</Text>
            <Button label={busy ? t("processing") : t("generateNotes")} variant="ghost" onPress={generateNotes} disabled={busy || !isServer} icon={<Sparkles color={theme.text} size={14} />} />
          </View>
          {(notes.data ?? []).length === 0 ? (
            <EmptyState title={t("noNotes")} />
          ) : (
            (notes.data ?? []).map((n) => (
              <Card key={n.id} style={{ gap: spacing.xs }}>
                <Text style={{ color: theme.text, fontWeight: "700" }}>{n.title}</Text>
                <Text style={{ color: theme.muted, lineHeight: 20 }}>{n.summary}</Text>
              </Card>
            ))
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
