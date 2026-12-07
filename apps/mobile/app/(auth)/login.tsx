import { useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Screen, Title, Subtitle, Field, Button, Label } from "../../src/ui";
import { useTheme, spacing } from "../../src/theme";
import { useAuth } from "../../src/auth";
import { useI18n } from "../../src/i18n";

export default function Login() {
  const { t, locale, rtl } = useI18n();
  const router = useRouter();
  const theme = useTheme();
  const login = useAuth((s) => s.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await login(email.trim(), password);
      router.replace("/home");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, padding: spacing.lg, gap: spacing.lg, justifyContent: "center" }}>
        <View style={{ gap: spacing.sm }}>
          <Title>{t("signIn")}</Title>
          <Subtitle>Tarjuman</Subtitle>
        </View>
        <View style={{ gap: spacing.md }}>
          <View style={{ gap: spacing.xs }}>
            <Label>{t("email")}</Label>
            <Field value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" />
          </View>
          <View style={{ gap: spacing.xs }}>
            <Label>{t("password")}</Label>
            <Field value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" />
          </View>
          {error ? <Text style={{ color: theme.recording, fontSize: 13 }}>{error}</Text> : null}
          <Button label={t("signIn")} onPress={submit} disabled={busy || !email || !password} />
          <Pressable onPress={() => router.push("/register")}>
            <Text style={{ color: theme.accent, textAlign: "center", fontWeight: "600" }}>{t("noAccount")}</Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}
