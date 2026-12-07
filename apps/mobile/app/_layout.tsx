import "react-native-gesture-handler";
import { useEffect } from "react";
import { Stack } from "expo-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { useAuth } from "../src/auth";
import { initDb } from "../src/db";
import { useTheme } from "../src/theme";

const queryClient = new QueryClient();

export default function RootLayout() {
  const hydrate = useAuth((s) => s.hydrate);
  const theme = useTheme();

  useEffect(() => {
    hydrate();
    initDb();
  }, [hydrate]);

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style={theme.dark ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.background } }} />
    </QueryClientProvider>
  );
}
