import Link from "next/link";
import { AudioLines, Globe, Mic, FileText, Shield, Download, Check, Languages, ArrowLeft, ArrowRight } from "lucide-react";
import { createTranslator, isRtlLocale, localeMeta, locales, normalizeLocale, type Locale } from "@tarjuman/i18n";
import { SiteShell } from "../components/site-shell";

const features = [
  { icon: Mic, en: ["Live transcription", "Capture conversations with a workflow built for meetings, not just dictation."], fr: ["Transcription en direct", "Capturez les conversations avec un flux pensé pour les réunions, pas seulement la dictée."], ar: ["نسخ مباشر", "التقط المحادثات بتدفق عمل مصمم للاجتماعات وليس للإملاء فقط."], it: ["Trascrizione dal vivo", "Cattura le conversazioni con un flusso pensato per le riunioni, non solo per la dettatura."], "zh-CN": ["实时转写", "以面向会议而非单纯听写的流程捕捉对话。"] },
  { icon: Languages, en: ["Real-time translation", "Follow speech across languages with a clear original-and-translation workspace."], fr: ["Traduction en temps réel", "Suivez la parole entre langues dans un espace clair avec original et traduction."], ar: ["ترجمة فورية", "تابع الكلام بين اللغات في مساحة عمل واضحة تعرض الأصل والترجمة."], it: ["Traduzione in tempo reale", "Segui il parlato tra lingue diverse in uno spazio chiaro con originale e traduzione."], "zh-CN": ["实时翻译", "在清晰的原文与译文工作区中跨语言跟进发言。"] },
  { icon: FileText, en: ["AI meeting notes", "Turn recordings into structured summaries, decisions, and action items."], fr: ["Notes de réunion IA", "Transformez les enregistrements en résumés structurés, décisions et actions."], ar: ["ملاحظات اجتماع بالذكاء الاصطناعي", "حوّل التسجيلات إلى ملخصات منظمة وقرارات وبنود عمل."], it: ["Note riunione IA", "Trasforma le registrazioni in riepiloghi strutturati, decisioni e azioni."], "zh-CN": ["AI 会议纪要", "将录音整理为结构化摘要、决策和行动项。"] },
  { icon: Shield, en: ["Local-first privacy", "Your meeting data stays under your control. Provider choices are explicit."], fr: ["Confidentialité local d’abord", "Vos données de réunion restent sous votre contrôle. Les choix de fournisseurs sont explicites."], ar: ["خصوصية محلية أولًا", "تبقى بيانات اجتماعاتك تحت سيطرتك. خيارات المزودين واضحة."], it: ["Privacy locale prima di tutto", "I dati delle riunioni restano sotto il tuo controllo. Le scelte dei provider sono esplicite."], "zh-CN": ["本地优先隐私", "会议数据始终由你掌控。服务提供方选择清晰明确。"] },
  { icon: Globe, en: ["Built for multilingual work", "English, Arabic, French, Italian, Chinese, and experimental Algerian Darija."], fr: ["Conçu pour le travail multilingue", "Anglais, arabe, français, italien, chinois et darija algérienne expérimentale."], ar: ["مبني للعمل متعدد اللغات", "الإنجليزية والعربية والفرنسية والإيطالية والصينية والدارجة الجزائرية التجريبية."], it: ["Creato per il lavoro multilingue", "Inglese, arabo, francese, italiano, cinese e darija algerina sperimentale."], "zh-CN": ["为多语言工作而生", "英语、阿拉伯语、法语、意大利语、中文，以及实验性的阿尔及利亚达里贾语。"] },
  { icon: AudioLines, en: ["Meeting workspace", "Transcript, translation, notes, and exports in one focused desktop app."], fr: ["Espace de réunion", "Transcription, traduction, notes et exports dans une application de bureau focalisée."], ar: ["مساحة عمل للاجتماعات", "النسخ والترجمة والملاحظات والتصدير في تطبيق سطح مكتب مركز."], it: ["Spazio riunioni", "Trascrizione, traduzione, note ed esportazioni in un’app desktop focalizzata."], "zh-CN": ["会议工作区", "在一个专注的桌面应用中完成转写、翻译、笔记与导出。"] },
] as const;

const copyByLocale = {
  en: { original: "Original", translated: "Translated", example: "Example conversation", exampleNote: "Illustrative example for product presentation.", how: "How it works", howBody: "Record audio, transcribe speech, translate segments, and review notes in one workflow.", offline: "Local & cloud", offlineBody: "Use local models where available or connect a configured provider when needed.", useCases: "Use cases", useCasesBody: "International teams, interviews, customer calls, education, and multilingual services." },
  fr: { original: "Original", translated: "Traduction", example: "Exemple de conversation", exampleNote: "Exemple illustratif pour la présentation du produit.", how: "Comment ça marche", howBody: "Enregistrez l’audio, transcrivez la parole, traduisez les segments et relisez les notes dans un seul flux.", offline: "Local et cloud", offlineBody: "Utilisez des modèles locaux quand ils sont disponibles ou connectez un fournisseur configuré si nécessaire.", useCases: "Cas d’usage", useCasesBody: "Équipes internationales, entretiens, appels clients, éducation et services multilingues." },
  ar: { original: "الأصل", translated: "الترجمة", example: "مثال محادثة", exampleNote: "مثال توضيحي لعرض المنتج.", how: "كيف يعمل", howBody: "سجّل الصوت، ثم انسخ الكلام، وترجم المقاطع، وراجع الملاحظات في تدفق واحد.", offline: "محلي وسحابي", offlineBody: "استخدم النماذج المحلية عند توفرها أو اربط مزودًا مُعدًا عند الحاجة.", useCases: "حالات الاستخدام", useCasesBody: "الفرق الدولية، المقابلات، مكالمات العملاء، التعليم، والخدمات متعددة اللغات." },
  it: { original: "Originale", translated: "Tradotto", example: "Esempio di conversazione", exampleNote: "Esempio illustrativo per la presentazione del prodotto.", how: "Come funziona", howBody: "Registra l’audio, trascrivi il parlato, traduci i segmenti e rivedi le note in un unico flusso.", offline: "Locale e cloud", offlineBody: "Usa modelli locali quando disponibili oppure collega un provider configurato quando serve.", useCases: "Casi d’uso", useCasesBody: "Team internazionali, interviste, chiamate clienti, formazione e servizi multilingue." },
  "zh-CN": { original: "原文", translated: "译文", example: "对话示例", exampleNote: "用于产品展示的示意示例。", how: "工作原理", howBody: "在一个流程中完成录音、语音转写、分段翻译和笔记查看。", offline: "本地与云端", offlineBody: "在可用时使用本地模型，或在需要时连接已配置的服务提供方。", useCases: "使用场景", useCasesBody: "国际团队、访谈、客户沟通、教育与多语言服务。" },
} as const;

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const tr = createTranslator(locale);
  const dir = isRtlLocale(locale) ? "rtl" : "ltr";
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;
  const copy = copyByLocale[locale];

  return (
    <SiteShell locale={locale}>
      <section className="py-20 md:py-28">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_.9fr] items-end">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-3 py-1 text-xs text-[#D8CCFF]">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              {tr("marketing.heroBadge")}
            </div>
            <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl md:text-7xl">
              {tr("marketing.heroTitleA")}
              <span className="block text-[#A78BFA]">{tr("marketing.heroTitleB")}</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#B8B8CC]">{tr("marketing.heroBody")}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={`/${locale}/downloads`} className="inline-flex items-center gap-2 rounded-md bg-[#8B5CF6] px-5 py-3 text-sm font-medium text-white hover:bg-[#7C4FE3] transition-colors">
                <Download className="size-4" /> {tr("common.seeAvailability")}
              </Link>
              <Link href={`/${locale}/features`} className="inline-flex items-center gap-2 rounded-md border border-[#3A3B55] bg-white/5 px-5 py-3 text-sm font-medium text-white hover:bg-white/10 transition-colors">
                {tr("common.exploreFeatures")} <Arrow className="size-4" />
              </Link>
            </div>
            <p className="mt-4 text-xs text-[#8D8DA5]">{tr("marketing.heroNote")}</p>
          </div>
          <div className="rounded-2xl border border-[#2A2B42] bg-[#15162A] p-6 shadow-2xl shadow-black/30">
            <div className="text-sm text-[#A78BFA] mb-2">{tr("marketing.heroCardLabel")}</div>
            <div className="text-2xl font-semibold">{tr("marketing.heroCardTitle")}</div>
            <p className="mt-3 text-sm leading-7 text-[#B8B8CC]">{tr("marketing.heroCardBody")}</p>
            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              {[["Live","capture"],["3-panel","workspace"],["Local","engine"]].map(([a,b])=>(
                <div key={a} className="rounded-xl border border-[#2A2B42] bg-[#10111C] p-4"><div className="font-semibold text-white">{a}</div><div className="text-xs text-[#8D8DA5] mt-1">{b}</div></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="pb-8">
        <div className="overflow-hidden rounded-2xl border border-[#2A2B42] bg-[#121325] shadow-2xl shadow-black/40">
          <div className="flex items-center gap-2 border-b border-[#2A2B42] px-4 py-3 bg-[#15162A]">
            <div className="flex gap-1.5"><span className="size-3 rounded-full bg-white/10"/><span className="size-3 rounded-full bg-white/10"/><span className="size-3 rounded-full bg-white/10"/></div>
            <div className="mx-auto text-xs text-[#8D8DA5]">Tarjuman Desktop</div>
          </div>
          <div className="relative">
            <img src="/screenshots/desktop-overview.png" alt="Tarjuman desktop workspace screenshot" className="w-full block" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D0E19]/20 via-transparent to-transparent pointer-events-none" />
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-[#8D8DA5]">Screenshot of the Tarjuman desktop workspace (development build).</p>
      </section>

      <section className="py-20 border-t border-[#2A2B42]">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#A78BFA]">{tr("marketing.featuresEyebrow")}</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{tr("marketing.featuresTitle")}</h2>
          <p className="mt-4 text-[#B8B8CC]">{tr("marketing.featuresBody")}</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => {
            const [title, desc] = f[locale] as unknown as [string, string];
            const Icon = f.icon;
            return (
              <div key={title} className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#8B5CF6]/15 text-[#A78BFA]"><Icon className="size-5"/></div>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#B8B8CC]">{desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="py-20 border-t border-[#2A2B42] grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
          <p className="text-sm font-medium text-[#A78BFA]">{copy.example}</p>
          <div className="mt-4 space-y-4 text-sm">
            <div className="rounded-xl bg-[#10111C] p-4 border border-[#2A2B42]"><div className="text-xs text-[#8D8DA5] mb-1">{copy.original} · EN</div><p>Can we confirm the delivery date for next week?</p></div>
            <div className="rounded-xl bg-[#10111C] p-4 border border-[#8B5CF6]/20"><div className="text-xs text-[#A78BFA] mb-1">{copy.translated} · FR</div><p>Pouvons-nous confirmer la date de livraison pour la semaine prochaine ?</p></div>
          </div>
          <p className="mt-4 text-xs text-[#8D8DA5]">{copy.exampleNote}</p>
        </div>
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
            <h3 className="font-semibold">{copy.how}</h3>
            <p className="mt-2 text-sm leading-6 text-[#B8B8CC]">{copy.howBody}</p>
          </div>
          <div className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
            <h3 className="font-semibold">{copy.offline}</h3>
            <p className="mt-2 text-sm leading-6 text-[#B8B8CC]">{copy.offlineBody}</p>
          </div>
          <div className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
            <h3 className="font-semibold">{copy.useCases}</h3>
            <p className="mt-2 text-sm leading-6 text-[#B8B8CC]">{copy.useCasesBody}</p>
          </div>
        </div>
      </section>

      <section className="py-20 border-t border-[#2A2B42] grid gap-10 lg:grid-cols-2 items-start">
        <div>
          <p className="text-sm font-medium text-[#A78BFA]">{tr("marketing.privacyEyebrow")}</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">{tr("marketing.privacyTitle")}</h2>
          <p className="mt-4 text-[#B8B8CC] leading-7">{tr("marketing.privacyBody")}</p>
          <ul className="mt-6 space-y-3 text-sm text-[#D8D8E8]">
            {["No hidden uploads", "Explicit provider configuration", "Local meeting records", "Clear privacy controls"].map((item)=> (
              <li key={item} className="flex items-center gap-2"><Check className="size-4 text-[#A78BFA]"/>{item}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
          <div className="text-sm font-medium mb-4">{tr("nav.languages")}</div>
          <div className="flex flex-wrap gap-2">
            {["English","العربية","Français","Italiano","中文","Darija (experimental)"].map(l=>(<span key={l} className="rounded-full border border-[#2A2B42] bg-white/5 px-3 py-1.5 text-sm text-[#D8D8E8]">{l}</span>))}
          </div>
          <div className="mt-6 border-t border-[#2A2B42] pt-4 text-sm text-[#B8B8CC]">RTL interfaces and Arabic-first workflows are a core part of the product.</div>
        </div>
      </section>

      <section className="py-20 border-t border-[#2A2B42]">
        <div className="rounded-2xl border border-[#8B5CF6]/20 bg-gradient-to-b from-[#8B5CF6]/15 to-transparent p-8 md:p-12 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">{tr("marketing.ctaTitle")}</h2>
          <p className="mt-3 text-[#B8B8CC]">{tr("marketing.ctaBody")}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href={`/${locale}/downloads`} className="inline-flex items-center gap-2 rounded-md bg-[#8B5CF6] px-5 py-3 text-sm font-medium text-white hover:bg-[#7C4FE3]">{tr("common.seeAvailability")}</Link>
            <Link href={`/${locale}/roadmap`} className="inline-flex items-center gap-2 rounded-md border border-[#3A3B55] px-5 py-3 text-sm font-medium hover:bg-white/5">{tr("common.seeRoadmap")}</Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
