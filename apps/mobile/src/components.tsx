import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewProps } from "react-native";
import { useTheme, radius, spacing } from "./theme";

export function Screen({ children, style, ...rest }: ViewProps) {
  const theme = useTheme();
  return <View {...rest} style={[styles.screen, { backgroundColor: theme.background }, style]}>{children}</View>;
}

export function Card({ children, style, ...rest }: ViewProps) {
  const theme = useTheme();
  return <View {...rest} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }, style]}>{children}</View>;
}

export function Title({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  return <Text style={[styles.title, { color: theme.text }]}>{children}</Text>;
}

export function Subtitle({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  return <Text style={[styles.subtitle, { color: theme.muted }]}>{children}</Text>;
}

export function Label({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  return <Text style={[styles.label, { color: theme.muted }]}>{children}</Text>;
}

export function Field({ label, ...props }: TextInputProps & { label?: string }) {
  const theme = useTheme();
  return (
    <View style={{ gap: spacing.xs }}>
      {label ? <Label>{label}</Label> : null}
      <TextInput
        {...props}
        placeholderTextColor={theme.muted}
        style={[styles.input, { color: theme.text, backgroundColor: theme.elevated, borderColor: theme.border }, props.style]}
      />
    </View>
  );
}

export function Button({
  title,
  onPress,
  variant = "primary",
  loading,
  disabled,
}: {
  title: string;
  onPress?: () => void;
  variant?: "primary" | "ghost" | "danger";
  loading?: boolean;
  disabled?: boolean;
}) {
  const theme = useTheme();
  const bg = variant === "primary" ? theme.primary : variant === "danger" ? theme.recording : "transparent";
  const fg = variant === "ghost" ? theme.text : "#FFFFFF";
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: variant === "ghost" ? theme.border : bg, opacity: pressed || disabled ? 0.7 : 1 },
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>}
    </Pressable>
  );
}

export function Pill({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.pill, { borderColor: active ? theme.primary : theme.border, backgroundColor: active ? theme.primary : "transparent" }]}
    >
      <Text style={{ color: active ? "#FFFFFF" : theme.text, fontSize: 13, fontWeight: "600" }}>{label}</Text>
    </Pressable>
  );
}

export function Empty({ text }: { text: string }) {
  const theme = useTheme();
  return <Text style={{ color: theme.muted, textAlign: "center", paddingVertical: spacing.xl }}>{text}</Text>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.lg },
  card: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm },
  title: { fontSize: 26, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, lineHeight: 20 },
  label: { fontSize: 12, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.6 },
  input: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: 16 },
  button: { borderRadius: radius.pill, paddingVertical: 14, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  buttonText: { fontSize: 15, fontWeight: "700" },
  pill: { paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1 },
});
