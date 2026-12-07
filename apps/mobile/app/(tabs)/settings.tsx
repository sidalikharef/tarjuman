import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { ChevronRight, Globe, KeyRound, Languages, LogOut, Moon, User } from "lucide-react-native";
import { Screen, Card, Title, Label, Button, Field } from "../../src/ui";
import { useTheme, spacing } from "../../src/theme";
import { useAuth } from "../../src/auth";
import { api, apiBaseUrl } from "../../src/api";
import { useI18n, mobileLocaleMeta } from "../../src/i18n";

export default function SettingsScreen() {
  const { t, locale } = useI18n();
  const theme = useTheme();
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const access = useAuth((s) => s.access);
  const logout = useAuth((s) => s.logout);
  const [keyName, setKeyName] = useState("mobile");
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function createKey() {
    if (!access) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api(access).createApiKey({ name: keyName || "mobile" });
      setCreatedKey(res.key);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  function signOut() {
    Alert.alert(t("logout"), undefined, [
      { text: t("discard"), style: "cancel" },
      {
        text: t("logout"),
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/welcome");
        },
      },
    ]);
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Title>{t("settings")}</Title>

        <Card style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: theme.primary, alignItems: "center", justifyContent: "center" }}>
              <User color="#FFFFFF" size={20} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontWeight: "700", fontSize: 16 }}>{user?.name ?? "Tarjuman"}</Text>
              <Text style={{ color: theme.muted, fontSize: 13 }}>{user?.email}</Text>
            </View>
          </View>
          <Text style={{ color: theme.muted, fontSize: 12 }}>{t("account")} · {user?.role} · {user?.workspaceId.slice(0, 8)}</Text>
        </Card>

        <Card style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
            <Globe color={theme.accent} size={18} />
            <Label>{t("apiConnection")}</Label>
          </View>
          <Text style={{ color: theme.text, fontWeight: "600" }}>{t("apiUrl")}</Text>
          <Text selectable style={{ color: theme.muted, fontSize: 13 }}>{apiBaseUrl}</Text>
        </Card>

        <Card style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
            <Languages color={theme.accent} size={18} />
            <Label>{t("language")}</Label>
          </View>
          <Pressable onPress={() => router.push("/language")}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text style={{ color: theme.text, flex: 1, fontWeight: "600" }}>{mobileLocaleMeta[locale].nativeName}</Text>
              <ChevronRight color={theme.muted} size={18} />
            </View>
          </Pressable>
        </Card>

        <Card style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
            <Moon color={theme.accent} size={18} />
            <Label>{t("theme")}</Label>
          </View>
          <Text style={{ color: theme.text }}>{theme.dark ? t("dark") : t("light")} · {t("system")}</Text>
        </Card>

        <Card style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
            <KeyRound color={theme.accent} size={18} />
            <Label>{t("apiKeys")}</Label>
          </View>
          <Field value={keyName} onChangeText={setKeyName} placeholder="mobile" autoCapitalize="none" />
          <Button label={busy ? t("uploading") : t("createApiKey")} variant="ghost" onPress={createKey} disabled={busy || !access} />
          {createdKey ? (
            <Text selectable style={{ color: theme.success, fontSize: 12 }}>{createdKey}</Text>
          ) : null}
          {error ? <Text style={{ color: theme.recording, fontSize: 12 }}>{error}</Text> : null}
        </Card>

        <Button label={t("logout")} variant="danger" onPress={signOut} icon={<LogOut color="#FFFFFF" size={16} />} />
      </ScrollView>
    </Screen>
  );
}
