import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tarjuman — Every conversation. Every language.",
  description: "Open-source multilingual AI meeting assistant for transcription, translation, and notes.",
  metadataBase: new URL("https://tarjumanhub.com"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
