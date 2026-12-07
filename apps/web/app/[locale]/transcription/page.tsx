import { SiteShell, PageHeader } from "../../components/site-shell";
import { normalizeLocale, type Locale } from "@tarjuman/i18n";

const copy = {en:{eyebrow:`Transcription`,title:`Live transcription built for real meetings`,body:`Turn speech into readable, timestamped text so participants can follow and review what was said.`,cards:[{title:`Timestamped segments`,body:`Keep time context for quick review.`},{title:`Meeting-focused flow`,body:`Designed for meetings, interviews, and calls.`},{title:`Readable workspace`,body:`Structured transcript view during and after meetings.`},{title:`Review later`,body:`Return to a clear textual record.`}]},fr:{eyebrow:`Transcription`,title:`Transcription en direct pour les vraies réunions`,body:`Transformez la parole en texte lisible et horodaté pour suivre et relire.`,cards:[{title:`Segments horodatés`,body:`Conservez le contexte temporel.`},{title:`Flux orienté réunion`,body:`Pour réunions, entretiens et appels.`},{title:`Espace lisible`,body:`Vue structurée pendant et après.`},{title:`Relire plus tard`,body:`Retrouvez une trace textuelle claire.`}]},ar:{eyebrow:`النسخ`,title:`نسخ مباشر مبني للاجتماعات الحقيقية`,body:`حوّل الكلام إلى نص واضح ومؤرخ زمنيًا للمتابعة والمراجعة.`,cards:[{title:`مقاطع زمنية`,body:`احتفظ بسياق الوقت للمراجعة.`},{title:`تدفق للاجتماعات`,body:`مصمم للاجتماعات والمقابلات والمكالمات.`},{title:`مساحة مقروءة`,body:`عرض منظم أثناء الاجتماع وبعده.`},{title:`مراجعة لاحقة`,body:`عد إلى سجل نصي واضح.`}]},it:{eyebrow:`Trascrizione`,title:`Trascrizione live per riunioni reali`,body:`Trasforma il parlato in testo leggibile e con timestamp.`,cards:[{title:`Segmenti con timestamp`,body:`Mantieni il contesto temporale.`},{title:`Flusso per riunioni`,body:`Per riunioni, interviste e chiamate.`},{title:`Spazio leggibile`,body:`Vista strutturata durante e dopo.`},{title:`Rivedi dopo`,body:`Torna a una traccia testuale chiara.`}]},"zh-CN":{eyebrow:`转写`,title:`为真实会议打造的实时转写`,body:`将语音转换为可读且带时间戳的文本。`,cards:[{title:`时间戳片段`,body:`保留时间上下文便于回看。`},{title:`面向会议流程`,body:`为会议、访谈和通话设计。`},{title:`可读工作区`,body:`会中会后结构化转写视图。`},{title:`会后回顾`,body:`回到清晰的文本记录。`}]}} as const;

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const c = copy[locale];
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={c.eyebrow} title={c.title} description={c.body} />
      <section className="py-14 grid gap-6 md:grid-cols-2">
        {c.cards.map((card) => (
          <div key={card.title} className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
            <h2 className="font-semibold text-lg">{card.title}</h2>
            <p className="mt-2 text-sm leading-6 text-[#B8B8CC]">{card.body}</p>
          </div>
        ))}
      </section>
    </SiteShell>
  );
}
