import { SiteShell, PageHeader } from "../../components/site-shell";
import { normalizeLocale, type Locale } from "@tarjuman/i18n";
import { pick, site } from "../../content";
import { Mic, Languages, FileText, Shield, AudioLines, Keyboard } from "lucide-react";

const copy = {
  en: {
    eyebrow: "Features", title: "Built for real multilingual meetings", body: "The core workflow: capture speech, understand it across languages, and leave with clear notes.",
    items: [
      { icon: "mic", title: "Live transcription", body: "Capture meeting speech into timestamped transcript segments. Designed for real conversations and multilingual contexts." },
      { icon: "lang", title: "Live translation", body: "Show original and translated text side by side so participants can follow in their preferred language." },
      { icon: "notes", title: "AI notes", body: "Generate structured summaries, action items, and editable notes from meeting content when summarization is configured." },
      { icon: "shield", title: "Local-first controls", body: "Keep meeting data local by default. Provider and model choices are visible and configurable." },
      { icon: "audio", title: "Meeting workspace", body: "Manage meetings, review transcripts, inspect details, and export records from a focused desktop interface." },
      { icon: "kbd", title: "Productivity UX", body: "Command palette, keyboard-friendly navigation, clear statuses, and a professional dark/light interface." },
    ]
  },
  fr: {
    eyebrow: "Fonctionnalités", title: "Conçu pour les vraies réunions multilingues", body: "Le flux essentiel : capter la parole, la comprendre entre langues et repartir avec des notes claires.",
    items: [
      { icon: "mic", title: "Transcription en direct", body: "Transformez la parole en segments horodatés, adaptés aux conversations réelles." },
      { icon: "lang", title: "Traduction en direct", body: "Affichez l’original et la traduction côte à côte pour suivre dans la langue préférée." },
      { icon: "notes", title: "Notes IA", body: "Générez résumés structurés, actions et notes modifiables quand le résumé est configuré." },
      { icon: "shield", title: "Contrôles local d’abord", body: "Données locales par défaut. Choix de fournisseur et modèle visibles et configurables." },
      { icon: "audio", title: "Espace réunion", body: "Gérez les réunions, relisez les transcriptions et exportez depuis une interface desktop focalisée." },
      { icon: "kbd", title: "UX productivité", body: "Palette de commandes, navigation clavier, statuts clairs, interface sombre/claire professionnelle." },
    ]
  },
  ar: {
    eyebrow: "الميزات", title: "مصمم للاجتماعات متعددة اللغات الحقيقية", body: "التدفق الأساسي: التقاط الكلام، فهمه عبر اللغات، والخروج بملاحظات واضحة.",
    items: [
      { icon: "mic", title: "نسخ مباشر", body: "حوّل كلام الاجتماع إلى مقاطع زمنية مناسبة للمحادثات الحقيقية." },
      { icon: "lang", title: "ترجمة مباشرة", body: "اعرض الأصل والترجمة جنبًا إلى جنب ليتابع المشاركون بلغتهم المفضلة." },
      { icon: "notes", title: "ملاحظات الذكاء الاصطناعي", body: "أنشئ ملخصات منظمة وبنود عمل وملاحظات قابلة للتحرير عند إعداد الملخص." },
      { icon: "shield", title: "تحكم محلي أولًا", body: "البيانات محلية افتراضيًا. خيارات المزود والنموذج واضحة وقابلة للضبط." },
      { icon: "audio", title: "مساحة عمل الاجتماعات", body: "أدر الاجتماعات وراجع النصوص وصدّر السجلات من واجهة سطح مكتب مركزة." },
      { icon: "kbd", title: "تجربة إنتاجية", body: "لوحة أوامر، تنقل بلوحة المفاتيح، حالات واضحة، وواجهة داكنة/فاتحة احترافية." },
    ]
  },
  it: {
    eyebrow: "Funzionalità", title: "Pensato per riunioni multilingue reali", body: "Il flusso essenziale: catturare il parlato, capirlo tra lingue e uscire con note chiare.",
    items: [
      { icon: "mic", title: "Trascrizione live", body: "Cattura il parlato in segmenti con timestamp per conversazioni reali." },
      { icon: "lang", title: "Traduzione live", body: "Mostra originale e traduzione affiancati nella lingua preferita." },
      { icon: "notes", title: "Note IA", body: "Genera riepiloghi strutturati, azioni e note modificabili quando configurato." },
      { icon: "shield", title: "Controlli locale-first", body: "Dati locali per default. Scelte di provider e modello visibili e configurabili." },
      { icon: "audio", title: "Spazio riunioni", body: "Gestisci riunioni, rivedi trascrizioni ed esporta da un’interfaccia desktop focalizzata." },
      { icon: "kbd", title: "UX produttività", body: "Palette comandi, navigazione da tastiera, stati chiari, interfaccia scura/chiara professionale." },
    ]
  },
  "zh-CN": {
    eyebrow: "功能", title: "为真实多语言会议而构建", body: "核心流程：捕获语音、跨语言理解，并带着清晰笔记离开。",
    items: [
      { icon: "mic", title: "实时转写", body: "将会议语音捕获为带时间戳的片段，适合真实对话。" },
      { icon: "lang", title: "实时翻译", body: "并排显示原文与译文，让参与者按偏好语言跟进。" },
      { icon: "notes", title: "AI 笔记", body: "在配置摘要后生成结构化摘要、行动项和可编辑笔记。" },
      { icon: "shield", title: "本地优先控制", body: "默认本地保存数据。提供方与模型选择可见可配置。" },
      { icon: "audio", title: "会议工作区", body: "在专注的桌面界面中管理会议、审阅转写并导出记录。" },
      { icon: "kbd", title: "效率体验", body: "命令面板、键盘友好导航、清晰状态、专业深浅色界面。" },
    ]
  },
} as const;

const icons = { mic: Mic, lang: Languages, notes: FileText, shield: Shield, audio: AudioLines, kbd: Keyboard } as const;

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const c = copy[locale];
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={c.eyebrow} title={c.title} description={c.body} />
      <section className="py-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {c.items.map((f) => { const Icon = icons[f.icon as keyof typeof icons]; return (
          <div key={f.title} className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/70 p-6 hover:border-[#8B5CF6]/40 transition-colors">
            <div className="flex size-10 items-center justify-center rounded-lg bg-[#8B5CF6]/15 text-[#A78BFA]"><Icon className="size-5"/></div>
            <h2 className="mt-4 font-semibold text-lg">{f.title}</h2>
            <p className="mt-2 text-sm leading-6 text-[#B8B8CC]">{f.body}</p>
          </div>
        ); })}
      </section>
      <section className="pb-20">
        <div className="rounded-3xl border border-[#2A2B42] overflow-hidden bg-[#15162A]">
          <img src="/screenshots/desktop-overview.png" alt={c.title} className="w-full h-auto" />
        </div>
        <p className="mt-3 text-xs text-[#8D8DA5] text-center">{pick(locale,{en:"Actual product interface screenshot (desktop workspace).",fr:"Capture réelle de l’interface produit (espace desktop).",ar:"لقطة شاشة فعلية لواجهة المنتج (مساحة سطح المكتب).",it:"Screenshot reale dell’interfaccia prodotto (workspace desktop).","zh-CN":"真实产品界面截图（桌面工作区）。"})}</p>
      </section>
    </SiteShell>
  );
}
