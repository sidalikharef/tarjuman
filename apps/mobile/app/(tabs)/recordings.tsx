import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react-native";
import { Screen, Card, Pill, EmptyState, Button } from "../../src/ui";
import { useTheme, spacing } from "../../src/theme";
import { useAuth } from "../../src/auth";
import { listMeetings, listQueue } from "../../src/db";
import { processUploadQueue } from "../../src/recordings";
import { useI18n } from "../../src/i18n";

export default function RecordingsScreen() {
  const { t, locale, rtl } = useI18n();
  const theme = useTheme();
  const router = useRouter();
  const access = useAuth((s) => s.access);
  const [busy, setBusy] = useState<string | null>(null);

  const local = useQuery({ queryKey: ["local-meetings"], queryFn: listMeetings });
  const queue = useQuery({ queryKey: ["upload-queue"], queryFn: listQueue });

  useFocusEffect(
    useCallback(() => {
      local.refetch();
      queue.refetch();
    }, []),
  );

  async function retry(meetingId: string) {
    const meeting = (local.data ?? []).find((m) => m.id === meetingId);
    if (!meeting || !access) return;
    setBusy(meetingId);
    await processUploadQueue(access, meeting);
    setBusy(null);
    local.refetch();
    queue.refetch();
  }

  function queueState(meetingId: string): { label: string; color: string } {
    const item = (queue.data ?? []).find((q) => q.meeting_id === meetingId);
    if (!item) return { label: t("uploaded"), color: theme.success };
    if (item.last_error) return { label: t("failed"), color: theme.recording };
    return { label: t("pending"), color: theme.accent };
  }

  return (
    <Screen>
      <View style={{ padding: spacing.lg, flex: 1, gap: spacing.md }}>
        <Text style={{ color: theme.text, fontSize: 24, fontWeight: "800" }}>{t("recordings")}</Text>
        <FlatList
          data={local.data ?? []}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ gap: spacing.sm, paddingBottom: spacing.xxl }}
          ListEmptyComponent={<EmptyState title={t("emptyMeetings")} />}
          refreshing={local.isRefetching}
          onRefresh={() => {
            local.refetch();
            queue.refetch();
          }}
          renderItem={({ item }) => {
            const state = queueState(item.id);
            return (
              <Card style={{ gap: spacing.sm }}>
                <Pressable
                  onPress={() =>
                    item.server_id
                      ? router.push({ pathname: "/meeting/[id]", params: { id: item.server_id } })
                      : router.push({ pathname: "/meeting/[id]", params: { id: item.id } })
                  }
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={{ color: theme.text, fontWeight: "700" }} numberOfLines={1}>{item.title}</Text>
                      <Text style={{ color: theme.muted, fontSize: 12 }}>
                        {new Date(item.created_at).toLocaleString()} · {(item.duration_ms / 1000).toFixed(0)}s
                      </Text>
                    </View>
                    <Pill color={state.color}>{state.label}</Pill>
                  </View>
                </Pressable>
                {state.label === t("failed") ? (
                  <Button
                    label={busy === item.id ? t("uploading") : t("retry")}
                    variant="ghost"
                    onPress={() => retry(item.id)}
                    icon={<RefreshCw color={theme.text} size={16} />}
                  />
                ) : null}
              </Card>
            );
          }}
        />
      </View>
    </Screen>
  );
}
