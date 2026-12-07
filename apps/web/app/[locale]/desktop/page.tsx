import { SiteShell, PageHeader } from "../../components/site-shell";
import { normalizeLocale, type Locale } from "@tarjuman/i18n";

const copy = {en:{eyebrow:`Desktop application`,title:`A focused desktop workspace for multilingual meetings`,body:`Recording, transcript, translation, and notes together in a professional desktop environment.`,cards:[{title:`Meeting library`,body:`Organize and revisit meeting records.`},{title:`Transcript + translation`,body:`Structured side-by-side review.`},{title:`Notes panel`,body:`Summaries and action items in context.`},{title:`Coming soon`,body:`Verified desktop downloads after packaging and validation.`}]},fr:{eyebrow:`Application desktop`,title:`Un espace desktop focalisé pour réunions multilingues`,body:`Enregistrement, transcription, traduction et notes dans un environnement professionnel.`,cards:[{title:`Bibliothèque de réunions`,body:`Organisez et retrouvez les enregistrements.`},{title:`Transcription + traduction`,body:`Relecture structurée côte à côte.`},{title:`Panneau de notes`,body:`Résumés et actions en contexte.`},{title:`Bientôt disponible`,body:`Téléchargements après validation.`}]},ar:{eyebrow:`تطبيق سطح المكتب`,title:`مساحة عمل مكتبية مركزة للاجتماعات متعددة اللغات`,body:`التسجيل والنص والترجمة والملاحظات في بيئة احترافية.`,cards:[{title:`مكتبة الاجتماعات`,body:`نظّم السجلات وارجع إليها.`},{title:`نسخ + ترجمة`,body:`مراجعة منظمة جنبًا إلى جنب.`},{title:`لوحة الملاحظات`,body:`ملخصات وبنود عمل في السياق.`},{title:`قريبًا`,body:`تنزيلات مُتحقق منها بعد التحقق.`}]},it:{eyebrow:`Applicazione desktop`,title:`Uno spazio desktop focalizzato per riunioni multilingue`,body:`Registrazione, trascrizione, traduzione e note in un ambiente professionale.`,cards:[{title:`Libreria riunioni`,body:`Organizza e rivedi i record.`},{title:`Trascrizione + traduzione`,body:`Revisione strutturata affiancata.`},{title:`Pannello note`,body:`Riepiloghi e azioni nel contesto.`},{title:`Prossimamente`,body:`Download verificati dopo validazione.`}]},"zh-CN":{eyebrow:`桌面应用`,title:`专注的多语言会议桌面工作区`,body:`在专业桌面环境中汇集录音、转写、翻译和笔记。`,cards:[{title:`会议库`,body:`组织并回顾会议记录。`},{title:`转写 + 翻译`,body:`结构化并排审阅。`},{title:`笔记面板`,body:`上下文中的摘要与行动项。`},{title:`即将推出`,body:`打包验证后发布已验证下载。`}]}} as const;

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
