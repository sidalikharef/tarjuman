import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tarjuman — Every conversation. Every language.",
  description: "Open-source multilingual meeting assistant for live transcription, translation, and notes.",
  metadataBase: new URL("https://tarjumanhub.com"),
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/brand/logo.svg",
  },
  openGraph: {
    title: "Tarjuman",
    description: "Open-source multilingual meeting assistant for live transcription, translation, and notes.",
    url: "https://tarjumanhub.com",
    siteName: "Tarjuman",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">{children}</body>
    </html>
  );
}
