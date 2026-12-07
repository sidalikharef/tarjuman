import { Redirect } from "expo-router";
import { useAuth } from "../src/auth";
import { useTheme } from "../src/theme";
import { Loading } from "../src/ui";

export default function Index() {
  const ready = useAuth((s) => s.ready);
  const user = useAuth((s) => s.user);
  const theme = useTheme();

  if (!ready) return <Loading theme={theme} />;
  return user ? <Redirect href="/home" /> : <Redirect href="/welcome" />;
}
