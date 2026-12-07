import { Redirect, Tabs } from "expo-router";
import { View } from "react-native";
import { CalendarDays, FolderOpen, Home, Mic, Settings } from "lucide-react-native";
import { useAuth } from "../../src/auth";
import { useTheme } from "../../src/theme";
import { useI18n } from "../../src/i18n";

export default function TabsLayout() {
  const { t, locale, rtl } = useI18n();
  const theme = useTheme();
  const user = useAuth((s) => s.user);
  if (!user) return <Redirect href="/welcome" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.muted,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          borderTopWidth: 1,
          height: 72,
          paddingTop: 8,
          paddingBottom: 12,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        sceneStyle: { backgroundColor: theme.background },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{ title: t("home"), tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="meetings"
        options={{ title: t("meetings"), tabBarIcon: ({ color, size }) => <CalendarDays color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="record"
        options={{
          title: t("record"),
          tabBarIcon: () => (
            <View
              style={{
                width: 54,
                height: 54,
                borderRadius: 27,
                backgroundColor: theme.primary,
                alignItems: "center",
                justifyContent: "center",
                marginTop: -22,
                borderWidth: 4,
                borderColor: theme.surface,
              }}
            >
              <Mic color="#FFFFFF" size={24} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="recordings"
        options={{ title: t("recordings"), tabBarIcon: ({ color, size }) => <FolderOpen color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: t("settings"), tabBarIcon: ({ color, size }) => <Settings color={color} size={size} /> }}
      />
    </Tabs>
  );
}
