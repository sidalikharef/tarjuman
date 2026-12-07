import { SiteShell, PageHeader } from "../../components/site-shell";
import { normalizeLocale, type Locale } from "@tarjuman/i18n";

const copy = {en:{eyebrow:`Product`,title:`One workspace for multilingual meetings`,body:`Tarjuman brings transcription, translation, and AI notes into a local-first workflow for real conversations.`,cards:[{title:`Live transcript`,body:`Timestamped segments keep meetings easy to follow and review.`},{title:`Side-by-side translation`,body:`Original and translated text stay connected for context.`},{title:`AI notes`,body:`Structured summaries and action items from meeting content.`},{title:`Local-first control`,body:`Data handling and provider choices stay visible and explicit.`}]},fr:{eyebrow:`Produit`,title:`Un espace unique pour les réunions multilingues`,body:`Tarjuman réunit transcription, traduction et notes IA dans un flux local d’abord pour les vraies conversations.`,cards:[{title:`Transcription en direct`,body:`Des segments horodatés faciles à suivre et relire.`},{title:`Traduction côte à côte`,body:`L’original et la traduction restent liés pour le contexte.`},{title:`Notes IA`,body:`Résumés structurés et actions issus de la réunion.`},{title:`Contrôle local d’abord`,body:`Gestion des données et choix des fournisseurs visibles.`}]},ar:{eyebrow:`المنتج`,title:`مساحة عمل واحدة للاجتماعات متعددة اللغات`,body:`يجمع Tarjuman النسخ والترجمة وملاحظات الذكاء الاصطناعي في تدفق محلي أولًا للمحادثات الحقيقية.`,cards:[{title:`نسخ مباشر`,body:`مقاطع زمنية تجعل الاجتماعات سهلة المتابعة والمراجعة.`},{title:`ترجمة جنبًا إلى جنب`,body:`يبقى الأصل والترجمة مرتبطين للسياق.`},{title:`ملاحظات الذكاء الاصطناعي`,body:`ملخصات منظمة وبنود عمل من محتوى الاجتماع.`},{title:`تحكم محلي أولًا`,body:`تبقى معالجة البيانات وخيارات المزود واضحة.`}]},it:{eyebrow:`Prodotto`,title:`Un unico spazio per riunioni multilingue`,body:`Tarjuman riunisce trascrizione, traduzione e note IA in un flusso locale-first per conversazioni reali.`,cards:[{title:`Trascrizione live`,body:`Segmenti con timestamp facili da seguire e rivedere.`},{title:`Traduzione affiancata`,body:`Originale e traduzione restano collegati.`},{title:`Note IA`,body:`Riepiloghi strutturati e azioni dal contenuto della riunione.`},{title:`Controllo locale-first`,body:`Gestione dati e scelte provider visibili.`}]},"zh-CN":{eyebrow:`产品`,title:`一个面向多语言会议的工作区`,body:`Tarjuman 将转写、翻译与 AI 笔记整合到本地优先流程中，服务真实对话。`,cards:[{title:`实时转写`,body:`带时间戳片段便于跟进和回顾。`},{title:`并排翻译`,body:`原文与译文保持关联。`},{title:`AI 笔记`,body:`从会议内容生成结构化摘要和行动项。`},{title:`本地优先控制`,body:`数据处理与提供方选择可见明确。`}]}} as const;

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
