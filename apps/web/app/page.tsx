import { tokens } from "@tarjuman/design-system";

const features = [
  "Real-time transcription and translation",
  "Meeting notes and structured summaries",
  "Local-first privacy with configurable providers",
  "Multilingual support including Arabic RTL",
];

export default function Home() {
  return (
    <main style={{ background: tokens.color.background, color: tokens.color.foreground, minHeight: "100vh", fontFamily: tokens.font.sans }}>
      <div style={{ maxWidth: 1120, margin: "0 auto", padding: "48px 24px" }}>
        <p style={{ color: tokens.color.primary, fontWeight: 600 }}>Tarjuman</p>
        <h1 style={{ fontSize: 56, lineHeight: 1.05, margin: "12px 0 16px", maxWidth: 820 }}>Every conversation. Every language.</h1>
        <p style={{ color: tokens.color.mutedForeground, fontSize: 20, maxWidth: 760 }}>
          Open-source AI meeting assistant for live transcription, translation, and notes. Built for privacy and real multilingual work.
        </p>
        <div style={{ display: "flex", gap: 12, marginTop: 28 }}>
          <a href="https://github.com/sidalikharef/tarjuman/releases" style={{ background: tokens.color.primary, color: "white", padding: "12px 18px", borderRadius: 10, textDecoration: "none" }}>Download</a>
          <a href="https://github.com/sidalikharef/tarjuman" style={{ border: `1px solid ${tokens.color.border}`, color: tokens.color.foreground, padding: "12px 18px", borderRadius: 10, textDecoration: "none" }}>GitHub</a>
        </div>
        <div style={{ marginTop: 40, border: `1px solid ${tokens.color.border}`, background: tokens.color.surface, borderRadius: 16, padding: 24 }}>
          <div style={{ color: tokens.color.mutedForeground, fontSize: 13 }}>Product preview</div>
          <div style={{ marginTop: 10, color: tokens.color.mutedForeground }}>Authentic desktop screenshots will be added when the new Tauri desktop reaches the connected milestone.</div>
        </div>
        <section style={{ marginTop: 48, display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 16 }}>
          {features.map((f) => (
            <div key={f} style={{ border: `1px solid ${tokens.color.border}`, background: tokens.color.surface, borderRadius: 14, padding: 20 }}>
              <h3 style={{ margin: 0, fontSize: 18 }}>{f}</h3>
              <p style={{ margin: "8px 0 0", color: tokens.color.mutedForeground }}>In active development; capabilities are documented against verified milestones.</p>
            </div>
          ))}
        </section>
        <footer style={{ marginTop: 56, paddingTop: 24, borderTop: `1px solid ${tokens.color.border}`, color: tokens.color.mutedForeground, fontSize: 14 }}>
          <p>Tarjuman is open source. No fabricated testimonials or performance claims.</p>
          <p>© Tarjuman contributors. Apache-2.0. Domain: tarjumanhub.com.</p>
        </footer>
      </div>
    </main>
  );
}
