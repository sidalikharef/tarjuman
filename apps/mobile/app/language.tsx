import { ScrollView, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react-native";
import { Screen, Card, Title, Subtitle, Label, Pill } from "../src/ui";
import { useTheme, spacing } from "../src/theme";
import { api } from "../src/api";
import { locale, interfaceLanguages } from "../src/i18n";

export default function LanguageScreen() {
  const theme = useTheme();
  const languages = useQuery({ queryKey: ["languages"], queryFn: () => api().languages() });
  const models = useQuery({ queryKey: ["models"], queryFn: () => api().models() });

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Title>Language</Title>
        <View style={{ gap: spacing.xs }}>
          <Label>Interface</Label>
          <Subtitle>
            The interface follows your device language ({locale.toUpperCase()}) and supports English, French and Arabic with right-to-left layout.
          </Subtitle>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            {interfaceLanguages.map((l) => (
              <Pill key={l} color={l === locale ? theme.primary : theme.muted}>{l}</Pill>
            ))}
          </View>
        </View>

        <View style={{ gap: spacing.sm }}>
          <Label>Recognition and translation</Label>
          {(languages.data ?? []).map((l) => (
            <Card key={l.code} style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
              <Text style={{ color: theme.text, flex: 1 }}>{l.name}</Text>
              <Text style={{ color: theme.muted, fontSize: 12 }}>{l.code}</Text>
              {l.code === "ar-dz" ? <Pill color={theme.accent}>experimental</Pill> : null}
            </Card>
          ))}
        </View>

        <View style={{ gap: spacing.sm }}>
          <Label>Installed models</Label>
          {(models.data ?? []).map((m) => (
            <Card key={m.id} style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
              <ArrowRight color={theme.muted} size={14} />
              <Text style={{ color: theme.text, flex: 1 }}>{m.id}</Text>
              <Text style={{ color: theme.muted, fontSize: 12 }}>{m.kind}</Text>
              <Pill color={m.installed ? theme.success : theme.muted}>{m.installed ? "installed" : "not installed"}</Pill>
            </Card>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}
