import { useFocusEffect, useRouter } from "expo-router";
import { useCallback } from "react";
import { ScrollView, Pressable, Text, View } from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronRight, Mic } from "lucide-react-native";
import { Screen, Card, Title, Subtitle, Pill, EmptyState } from "../../src/ui";
import { useTheme, spacing } from "../../src/theme";
import { useAuth } from "../../src/auth";
import { api } from "../../src/api";
import { listMeetings } from "../../src/db";
import { useI18n } from "../../src/i18n";

export default function HomeScreen() {
  const { t, locale, rtl } = useI18n();
  const theme = useTheme();
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const access = useAuth((s) => s.access);
  const queryClient = useQueryClient();

  const local = useQuery({ queryKey: ["local-meetings"], queryFn: listMeetings });
  const remote = useQuery({
    queryKey: ["meetings", access],
    queryFn: () => api(access).listMeetings(),
    enabled: Boolean(access),
  });

  useFocusEffect(
    useCallback(() => {
      local.refetch();
      if (access) remote.refetch();
    }, [access]),
  );

  const recent = (remote.data ?? []).slice(0, 5);
  const localRecent = (local.data ?? []).slice(0, 5);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <View style={{ gap: spacing.xs }}>
          <Subtitle>{t("goodDay")}</Subtitle>
          <Title>{user?.name ?? "Tarjuman"}</Title>
        </View>

        <Pressable onPress={() => router.push("/record")}>
          <Card style={{ backgroundColor: theme.primary, borderColor: theme.primary, flexDirection: "row", alignItems: "center", gap: spacing.md }}>
            <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: "#FFFFFF22", alignItems: "center", justifyContent: "center" }}>
              <Mic color="#FFFFFF" size={22} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: "#FFFFFF", fontWeight: "800", fontSize: 17 }}>{t("quickRecord")}</Text>
              <Text style={{ color: "#FFFFFFCC", fontSize: 13 }}>{t("welcomeBody")}</Text>
            </View>
            <ChevronRight color="#FFFFFF" size={20} />
          </Card>
        </Pressable>

        <View style={{ gap: spacing.sm }}>
          <Text style={{ color: theme.text, fontWeight: "700", fontSize: 17 }}>{t("recentMeetings")}</Text>
          {recent.length === 0 && localRecent.length === 0 ? (
            <EmptyState title={t("emptyMeetings")} />
          ) : (
            recent.map((m) => (
              <Pressable key={m.id} onPress={() => router.push({ pathname: "/meeting/[id]", params: { id: m.id } })}>
                <Card style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={{ color: theme.text, fontWeight: "700", fontSize: 15 }} numberOfLines={1}>{m.title}</Text>
                    <Text style={{ color: theme.muted, fontSize: 12 }}>{new Date(m.created_at).toLocaleString()}</Text>
                  </View>
                  <Pill color={theme.accent}>{m.state}</Pill>
                </Card>
              </Pressable>
            ))
          )}
          {localRecent.map((m) => (
            <Card key={m.id} style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={{ color: theme.text, fontWeight: "700", fontSize: 15 }} numberOfLines={1}>{m.title}</Text>
                <Text style={{ color: theme.muted, fontSize: 12 }}>{t("savedLocally")}</Text>
              </View>
              <Pill color={m.state === "failed" ? theme.recording : theme.success}>{m.state}</Pill>
            </Card>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}
