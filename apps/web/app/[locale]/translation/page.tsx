import { SiteShell, PageHeader } from "../../components/site-shell";
import { normalizeLocale, type Locale } from "@tarjuman/i18n";

const copy = {en:{eyebrow:`Translation`,title:`Real-time translation that keeps context`,body:`Follow meetings across languages with side-by-side text that preserves meaning.`,cards:[{title:`Side-by-side view`,body:`Original and translated text linked by segment.`},{title:`Configurable languages`,body:`Source/target separate from interface language.`},{title:`Meeting continuity`,body:`Translation inside the same workflow.`},{title:`Responsible presentation`,body:`Clear capabilities, no inflated claims.`}]},fr:{eyebrow:`Traduction`,title:`Traduction en temps réel qui préserve le contexte`,body:`Suivez les réunions entre langues avec un affichage côte à côte.`,cards:[{title:`Vue côte à côte`,body:`Original et traduction liés par segment.`},{title:`Langues configurables`,body:`Source/cible distinctes de l’interface.`},{title:`Continuité de réunion`,body:`Traduction dans le même flux.`},{title:`Présentation responsable`,body:`Capacités claires, sans promesses excessives.`}]},ar:{eyebrow:`الترجمة`,title:`ترجمة فورية تحافظ على السياق`,body:`تابع الاجتماعات عبر اللغات بنص جنبًا إلى جنب.`,cards:[{title:`عرض جنبًا إلى جنب`,body:`الأصل والترجمة مرتبطان حسب المقطع.`},{title:`لغات قابلة للضبط`,body:`المصدر/الهدف منفصلان عن لغة الواجهة.`},{title:`استمرارية الاجتماع`,body:`الترجمة داخل نفس سير العمل.`},{title:`عرض مسؤول`,body:`قدرات واضحة دون مبالغة.`}]},it:{eyebrow:`Traduzione`,title:`Traduzione in tempo reale che mantiene il contesto`,body:`Segui riunioni tra lingue con testo affiancato.`,cards:[{title:`Vista affiancata`,body:`Originale e traduzione collegati per segmento.`},{title:`Lingue configurabili`,body:`Sorgente/destinazione separate dall’interfaccia.`},{title:`Continuità riunione`,body:`Traduzione nello stesso flusso.`},{title:`Presentazione responsabile`,body:`Capacità chiare, senza promesse eccessive.`}]},"zh-CN":{eyebrow:`翻译`,title:`保留上下文的实时翻译`,body:`通过并排文本跨语言跟进会议。`,cards:[{title:`并排视图`,body:`原文与译文按片段关联。`},{title:`可配置语言`,body:`源/目标语言与界面语言独立。`},{title:`会议连续性`,body:`翻译在同一工作流中呈现。`},{title:`负责任呈现`,body:`能力清晰，不夸大。`}]}} as const;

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
