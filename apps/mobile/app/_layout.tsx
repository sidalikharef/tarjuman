import "react-native-gesture-handler";
import { useEffect } from "react";
import { I18nManager } from "react-native";
import { Stack } from "expo-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { useAuth } from "../src/auth";
import { initDb } from "../src/db";
import { useTheme } from "../src/theme";
import { isRtlLocale, useLocaleStore } from "../src/i18n";

const queryClient = new QueryClient();

export default function RootLayout() {
  const hydrate = useAuth((s) => s.hydrate);
  const theme = useTheme();
  const locale = useLocaleStore((s) => s.locale);

  useEffect(() => {
    hydrate();
    initDb();
  }, [hydrate]);

  useEffect(() => {
    const rtl = isRtlLocale(locale);
    if (I18nManager.isRTL !== rtl) {
      I18nManager.allowRTL(rtl);
      I18nManager.forceRTL(rtl);
    }
  }, [locale]);

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style={theme.dark ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.background } }} />
    </QueryClientProvider>
  );
}
