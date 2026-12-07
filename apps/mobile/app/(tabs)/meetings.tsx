import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react-native";
import { Screen, Card, Pill, EmptyState, Field } from "../../src/ui";
import { useTheme, spacing } from "../../src/theme";
import { useAuth } from "../../src/auth";
import { api } from "../../src/api";
import { useI18n } from "../../src/i18n";

export default function MeetingsScreen() {
  const { t, locale, rtl } = useI18n();
  const theme = useTheme();
  const router = useRouter();
  const access = useAuth((s) => s.access);
  const [query, setQuery] = useState("");

  const meetings = useQuery({
    queryKey: ["meetings", access],
    queryFn: () => api(access).listMeetings(),
    enabled: Boolean(access),
  });

  useFocusEffect(
    useCallback(() => {
      if (access) meetings.refetch();
    }, [access]),
  );

  const rows = (meetings.data ?? []).filter((m) => m.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <Screen>
      <View style={{ padding: spacing.lg, gap: spacing.md, flex: 1 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <Search color={theme.muted} size={18} />
          <View style={{ flex: 1 }}>
            <Field value={query} onChangeText={setQuery} placeholder={t("meetings")} />
          </View>
        </View>
        <FlatList
          data={rows}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ gap: spacing.sm, paddingBottom: spacing.xxl }}
          ListEmptyComponent={<EmptyState title={t("emptyMeetings")} />}
          refreshing={meetings.isRefetching}
          onRefresh={() => meetings.refetch()}
          renderItem={({ item }) => (
            <Pressable onPress={() => router.push({ pathname: "/meeting/[id]", params: { id: item.id } })}>
              <Card style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ color: theme.text, fontWeight: "700", fontSize: 15 }} numberOfLines={1}>{item.title}</Text>
                  <Text style={{ color: theme.muted, fontSize: 12 }}>
                    {item.source_language} → {item.target_language} · {new Date(item.created_at).toLocaleDateString()}
                  </Text>
                </View>
                <Pill color={item.state === "completed" ? theme.success : theme.accent}>{item.state}</Pill>
              </Card>
            </Pressable>
          )}
        />
      </View>
    </Screen>
  );
}
