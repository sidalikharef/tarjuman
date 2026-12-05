import { tokens } from "@tarjuman/design-system";
import { t } from "@tarjuman/i18n";

const nav = ["nav.overview", "nav.live", "nav.meetings", "nav.favorites", "nav.folders", "nav.trash"] as const;

export function App() {
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: tokens.color.background, color: tokens.color.foreground, fontFamily: tokens.font.sans }}>
      <aside style={{ width: 240, borderRight: `1px solid ${tokens.color.border}`, padding: 16, background: tokens.color.surface }}>
        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Tarjuman</div>
        <button style={{ width: "100%", marginBottom: 16, background: tokens.color.primary, color: "white", border: 0, borderRadius: 8, padding: "10px 12px" }}>
          {t("en", "meeting.new")}
        </button>
        {nav.map((key) => (
          <div key={key} style={{ padding: "10px 8px", color: tokens.color.mutedForeground }}>{t("en", key)}</div>
        ))}
        <div style={{ marginTop: 24, padding: "10px 8px", color: tokens.color.mutedForeground }}>{t("en", "nav.settings")}</div>
      </aside>
      <main style={{ flex: 1, padding: 32 }}>
        <h1 style={{ margin: 0, fontSize: 28 }}>Overview</h1>
        <p style={{ color: tokens.color.mutedForeground, maxWidth: 640 }}>
          Modern Tarjuman desktop shell (M1 scaffold). Engine connection, real meeting data, live workspace, and Tauri packaging are implemented in subsequent milestones.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 16, marginTop: 24 }}>
          {["Recent meetings", "Recorded duration", "Engine status"].map((label) => (
            <div key={label} style={{ background: tokens.color.surface, border: `1px solid ${tokens.color.border}`, borderRadius: 12, padding: 16 }}>
              <div style={{ color: tokens.color.mutedForeground, fontSize: 13 }}>{label}</div>
              <div style={{ marginTop: 10, fontSize: 22, fontWeight: 600 }}>—</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
