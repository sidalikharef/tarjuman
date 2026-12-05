import { tokens } from "@tarjuman/design-system";

export default function Page() {
  return (
    <main style={{ background: tokens.color.background, color: tokens.color.foreground, minHeight: "100vh", fontFamily: tokens.font.sans, padding: "48px 24px" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <a href="/" style={{ color: tokens.color.mutedForeground, textDecoration: "none" }}>Tarjuman</a>
        <h1 style={{ fontSize: 40, margin: "12px 0" }}>Community</h1>
        <p style={{ color: tokens.color.mutedForeground }}>
          This page is part of the Tarjuman website migration (Phase 5). Content will be expanded with verified product information.
        </p>
      </div>
    </main>
  );
}
