import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { AudioLines, ArrowRight } from "lucide-react-native";
import { Screen, Title, Subtitle, Button } from "../../src/ui";
import { useTheme, spacing, radius } from "../../src/theme";
import { useI18n } from "../../src/i18n";

export default function Welcome() {
  const { t, locale, rtl } = useI18n();
  const router = useRouter();
  const theme = useTheme();

  return (
    <Screen>
      <View style={styles.root}>
        <View style={styles.hero}>
          <View style={[styles.logo, { backgroundColor: theme.primary }]}>
            <AudioLines color="#FFFFFF" size={40} strokeWidth={2.2} />
          </View>
          <Text style={[styles.brand, { color: theme.text }]}>Tarjuman</Text>
          <Title>{t("welcomeTitle")}</Title>
          <Subtitle>{t("welcomeBody")}</Subtitle>
        </View>

        <View style={styles.actions}>
          <Button label={t("getStarted")} onPress={() => router.push("/register")} icon={<ArrowRight color="#FFFFFF" size={18} />} />
          <Button label={t("haveAccount")} variant="ghost" onPress={() => router.push("/login")} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: spacing.lg, justifyContent: "space-between" },
  hero: { flex: 1, justifyContent: "center", gap: spacing.md },
  logo: { width: 76, height: 76, borderRadius: radius.lg, alignItems: "center", justifyContent: "center", marginBottom: spacing.md },
  brand: { fontSize: 15, fontWeight: "700", letterSpacing: 2, textTransform: "uppercase" },
  actions: { gap: spacing.sm, paddingBottom: spacing.lg },
});
