import { SiteShell, PageHeader } from "../../components/site-shell";
import { createTranslator, normalizeLocale, type Locale } from "@tarjuman/i18n";
import { Mic, Languages, FileText, Shield, AudioLines, Keyboard } from "lucide-react";

const items = [
  { icon: Mic, title: "Live transcription", body: "Capture meeting speech into timestamped transcript segments. Designed for real conversations and multilingual contexts." },
  { icon: Languages, title: "Live translation", body: "Show original and translated text side by side so participants can follow in their preferred language." },
  { icon: FileText, title: "AI notes", body: "Generate structured summaries, action items, and editable notes from meeting content when summarization is configured." },
  { icon: Shield, title: "Local-first controls", body: "Keep meeting data local by default. Provider and model choices are visible and configurable." },
  { icon: AudioLines, title: "Meeting workspace", body: "Manage meetings, review transcripts, inspect details, and export records from a focused desktop interface." },
  { icon: Keyboard, title: "Productivity UX", body: "Command palette, keyboard-friendly navigation, clear statuses, and a professional dark/light interface." },
];

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const tr = createTranslator(locale);
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={tr("marketing.featuresEyebrow")} title={tr("marketing.featuresTitle")} description={tr("marketing.featuresBody")} />
      <section className="py-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((f) => (
          <div key={f.title} className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
            <div className="flex size-10 items-center justify-center rounded-lg bg-[#8B5CF6]/15 text-[#A78BFA]"><f.icon className="size-5"/></div>
            <h2 className="mt-4 font-semibold text-lg">{f.title}</h2>
            <p className="mt-2 text-sm leading-6 text-[#B8B8CC]">{f.body}</p>
          </div>
        ))}
      </section>
    </SiteShell>
  );
}
