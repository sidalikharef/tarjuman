import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tarjuman.sidalikharef.cc";

export const metadata: Metadata = {
  title: "Tarjuman — Every conversation. Every language.",
  description: "Tarjuman is a multilingual meeting assistant for live transcription, translation, and notes. In active development.",
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "/" },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/brand/logo.svg",
  },
  openGraph: {
    title: "Tarjuman",
    description: "Multilingual meeting assistant for live transcription, translation, and notes. In active development.",
    url: siteUrl,
    siteName: "Tarjuman",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">{children}</body>
    </html>
  );
}
