import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { radius, spacing, useTheme, type Theme } from "./theme";

export function Screen({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const theme = useTheme();
  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: theme.background }, style]} edges={["top", "left", "right"]}>
      {children}
    </SafeAreaView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const theme = useTheme();
  return (
    <View style={[{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1, borderRadius: radius.md, padding: spacing.lg }, style]}>
      {children}
    </View>
  );
}

export function Title({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return <Text style={{ color: theme.text, fontSize: 26, fontWeight: "700", letterSpacing: -0.5 }}>{children}</Text>;
}

export function Subtitle({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return <Text style={{ color: theme.muted, fontSize: 14, lineHeight: 20 }}>{children}</Text>;
}

export function Label({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return <Text style={{ color: theme.muted, fontSize: 12, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.8 }}>{children}</Text>;
}

export function Body({ children, muted }: { children: ReactNode; muted?: boolean }) {
  const theme = useTheme();
  return <Text style={{ color: muted ? theme.muted : theme.text, fontSize: 15, lineHeight: 21 }}>{children}</Text>;
}

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled,
  icon,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "ghost" | "danger";
  disabled?: boolean;
  icon?: ReactNode;
}) {
  const theme = useTheme();
  const bg = variant === "primary" ? theme.primary : variant === "danger" ? theme.recording : "transparent";
  const fg = variant === "primary" || variant === "danger" ? "#FFFFFF" : theme.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => ({
        backgroundColor: bg,
        opacity: disabled ? 0.4 : pressed ? 0.85 : 1,
        borderRadius: radius.md,
        paddingVertical: 14,
        paddingHorizontal: spacing.lg,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: spacing.sm,
        borderWidth: variant === "ghost" ? 1 : 0,
        borderColor: theme.border,
      })}
    >
      {icon}
      <Text style={{ color: fg, fontWeight: "700", fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

export function Field(props: TextInputProps) {
  const theme = useTheme();
  return (
    <TextInput
      placeholderTextColor={theme.muted}
      {...props}
      style={[
        {
          backgroundColor: theme.elevated,
          color: theme.text,
          borderColor: theme.border,
          borderWidth: 1,
          borderRadius: radius.sm,
          paddingHorizontal: spacing.md,
          paddingVertical: 12,
          fontSize: 15,
        },
        props.style,
      ]}
    />
  );
}

export function Row({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[{ flexDirection: "row", alignItems: "center", gap: spacing.sm }, style]}>{children}</View>;
}

export function Pill({ children, color }: { children: ReactNode; color?: string }) {
  const theme = useTheme();
  return (
    <View style={{ backgroundColor: (color ?? theme.primary) + "22", borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 }}>
      <Text style={{ color: color ?? theme.primary, fontSize: 12, fontWeight: "700" }}>{children}</Text>
    </View>
  );
}

export function Choice({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        borderWidth: 1,
        borderColor: active ? theme.primary : theme.border,
        backgroundColor: active ? theme.primary : "transparent",
        borderRadius: radius.pill,
        paddingHorizontal: spacing.md,
        paddingVertical: 8,
      }}
    >
      <Text style={{ color: active ? "#FFFFFF" : theme.text, fontSize: 13, fontWeight: "600" }}>{label}</Text>
    </Pressable>
  );
}

export function Loading({ theme }: { theme: Theme }) {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: theme.background }}>
      <ActivityIndicator color={theme.primary} size="large" />
    </View>
  );
}

export function EmptyState({ title, body }: { title: string; body?: string }) {
  const theme = useTheme();
  return (
    <View style={{ alignItems: "center", paddingVertical: spacing.xxl, gap: spacing.sm }}>
      <Text style={{ color: theme.text, fontWeight: "700", fontSize: 16 }}>{title}</Text>
      {body ? <Text style={{ color: theme.muted, textAlign: "center", fontSize: 14 }}>{body}</Text> : null}
    </View>
  );
}

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap: { gap: spacing.md },
  gapLg: { gap: spacing.lg },
  center: { alignItems: "center", justifyContent: "center" },
  pad: { padding: spacing.lg },
});
