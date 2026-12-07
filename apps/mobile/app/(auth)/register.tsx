import { useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Screen, Title, Subtitle, Field, Button, Label } from "../../src/ui";
import { useTheme, spacing } from "../../src/theme";
import { useAuth } from "../../src/auth";
import { useI18n } from "../../src/i18n";

export default function Register() {
  const { t, locale, rtl } = useI18n();
  const router = useRouter();
  const theme = useTheme();
  const register = useAuth((s) => s.register);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [workspace, setWorkspace] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await register(email.trim(), password, name.trim(), workspace.trim() || "My Workspace");
      router.replace("/home");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, flexGrow: 1, justifyContent: "center" }}>
        <View style={{ gap: spacing.sm }}>
          <Title>{t("createAccount")}</Title>
          <Subtitle>{t("welcomeBody")}</Subtitle>
        </View>
        <View style={{ gap: spacing.md }}>
          <View style={{ gap: spacing.xs }}>
            <Label>{t("name")}</Label>
            <Field value={name} onChangeText={setName} placeholder={t("name")} />
          </View>
          <View style={{ gap: spacing.xs }}>
            <Label>{t("email")}</Label>
            <Field value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" />
          </View>
          <View style={{ gap: spacing.xs }}>
            <Label>{t("workspace")}</Label>
            <Field value={workspace} onChangeText={setWorkspace} placeholder={t("workspace")} />
          </View>
          <View style={{ gap: spacing.xs }}>
            <Label>{t("password")}</Label>
            <Field value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" />
          </View>
          {error ? <Text style={{ color: theme.recording, fontSize: 13 }}>{error}</Text> : null}
          <Button label={t("createAccount")} onPress={submit} disabled={busy || !email || password.length < 8} />
          <Pressable onPress={() => router.push("/login")}>
            <Text style={{ color: theme.accent, textAlign: "center", fontWeight: "600" }}>{t("haveAccount")}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}
