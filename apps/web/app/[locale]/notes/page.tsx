import { SiteShell, PageHeader } from "../../components/site-shell";
import { normalizeLocale, type Locale } from "@tarjuman/i18n";

const copy = {en:{eyebrow:`AI notes`,title:`Meeting notes that turn speech into action`,body:`Transform meeting content into structured summaries, decisions, and follow-up items.`,cards:[{title:`Summaries`,body:`Capture key points quickly.`},{title:`Action items`,body:`Highlight next steps clearly.`},{title:`Reviewable output`,body:`Inspect notes before sharing.`},{title:`Context aware`,body:`Connected to transcript and translation context.`}]},fr:{eyebrow:`Notes IA`,title:`Des notes qui transforment la parole en action`,body:`Transformez le contenu en résumés, décisions et actions.`,cards:[{title:`Résumés`,body:`Capturez l’essentiel rapidement.`},{title:`Actions`,body:`Mettez en avant les prochaines étapes.`},{title:`Résultats relisibles`,body:`Vérifiez avant partage.`},{title:`Contexte lié`,body:`Lié à la transcription et traduction.`}]},ar:{eyebrow:`ملاحظات الذكاء الاصطناعي`,title:`ملاحظات تحول الكلام إلى عمل`,body:`حوّل محتوى الاجتماع إلى ملخصات وقرارات وبنود متابعة.`,cards:[{title:`ملخصات`,body:`التقط النقاط الأساسية بسرعة.`},{title:`بنود عمل`,body:`أبرز الخطوات التالية بوضوح.`},{title:`مخرجات قابلة للمراجعة`,body:`افحص الملاحظات قبل المشاركة.`},{title:`واعية بالسياق`,body:`مرتبطة بالنسخ والترجمة.`}]},it:{eyebrow:`Note IA`,title:`Note che trasformano il parlato in azione`,body:`Trasforma il contenuto in riepiloghi, decisioni e follow-up.`,cards:[{title:`Riepiloghi`,body:`Cattura i punti chiave rapidamente.`},{title:`Azioni`,body:`Evidenzia i prossimi passi.`},{title:`Output revisionabile`,body:`Controlla prima di condividere.`},{title:`Consapevole del contesto`,body:`Collegato a trascrizione e traduzione.`}]},"zh-CN":{eyebrow:`AI 笔记`,title:`把语音转化为行动的会议笔记`,body:`将会议内容整理为结构化摘要、决策和后续事项。`,cards:[{title:`摘要`,body:`快速抓住关键点。`},{title:`行动项`,body:`清晰突出下一步。`},{title:`可审阅输出`,body:`分享前检查笔记。`},{title:`具备上下文`,body:`与转写和翻译上下文关联。`}]}} as const;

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
