import { Pressable, ScrollView, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react-native";
import { Screen, Card, Title, Subtitle, Label, Pill } from "../src/ui";
import { useTheme, spacing } from "../src/theme";
import { api } from "../src/api";
import { mobileLocaleMeta, supportedLocales, useI18n } from "../src/i18n";

export default function LanguageScreen() {
  const theme = useTheme();
  const { t, locale, setLocale } = useI18n();
  const languages = useQuery({ queryKey: ["languages"], queryFn: () => api().languages() });
  const models = useQuery({ queryKey: ["models"], queryFn: () => api().models() });

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Title>{t("language")}</Title>
        <View style={{ gap: spacing.xs }}>
          <Label>{t("language")}</Label>
          <Subtitle>{t("welcomeBody")}</Subtitle>
          <View style={{ gap: spacing.sm }}>
            {supportedLocales.map((code) => {
              const meta = mobileLocaleMeta[code];
              const active = code === locale;
              return (
                <Pressable key={code} onPress={() => setLocale(code)}>
                  <Card style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, borderColor: active ? theme.primary : theme.border }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: "700" }}>{meta.nativeName}</Text>
                      <Text style={{ color: theme.muted, fontSize: 12 }}>{meta.name}</Text>
                    </View>
                    {active ? <Check color={theme.primary} size={18} /> : <Text style={{ color: theme.muted, fontSize: 12 }}>{meta.dir.toUpperCase()}</Text>}
                  </Card>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ gap: spacing.sm }}>
          <Label>{t("translation")}</Label>
          {(languages.data ?? []).map((l) => (
            <Card key={l.code} style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
              <Text style={{ color: theme.text, flex: 1 }}>{l.name}</Text>
              <Text style={{ color: theme.muted, fontSize: 12 }}>{l.code}</Text>
              {l.code === "ar-dz" ? <Pill color={theme.accent}>experimental</Pill> : null}
            </Card>
          ))}
        </View>

        <View style={{ gap: spacing.sm }}>
          <Label>{t("models")}</Label>
          {(models.data ?? []).map((m) => (
            <Card key={m.id} style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
              <Text style={{ color: theme.text, flex: 1 }}>{m.id}</Text>
              <Text style={{ color: theme.muted, fontSize: 12 }}>{m.kind}</Text>
              <Pill color={m.installed ? theme.success : theme.muted}>{m.installed ? "ok" : "—"}</Pill>
            </Card>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}
