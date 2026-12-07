import Link from "next/link";
import { Mic, Languages, FileText, Monitor, Smartphone, Shield, ArrowRight, CheckCircle2, Waves, Globe2 } from "lucide-react";
import { createTranslator, isRtlLocale, localeMeta, type Locale } from "@tarjuman/i18n";
import { pick, site } from "../content";

export function HomeSections({ locale = "en" as Locale }: { locale?: Locale }) {
  const tr = createTranslator(locale);
  const h = pick(locale, site.home);
  const common = pick(locale, site.common);
  const rtl = isRtlLocale(locale);
  const Arrow = ({ className = "size-4" }: { className?: string }) => <ArrowRight className={`${className} ${rtl ? "rotate-180" : ""}`} />;

  return (
    <>
      <section className="relative pt-16 pb-10 md:pt-24 md:pb-14">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute left-1/2 top-0 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[#8B5CF6]/18 blur-[120px]" />
          <div className="absolute right-0 top-40 h-[260px] w-[260px] rounded-full bg-[#C084FC]/10 blur-[90px]" />
        </div>
        <div className="grid gap-10 lg:grid-cols-[1.05fr_.95fr] items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-3 py-1 text-sm text-[#C4B5FD]">
              <span className="size-1.5 rounded-full bg-[#8B5CF6]" />{h.badge}
            </p>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-6xl max-w-4xl leading-[1.08]">{h.title}</h1>
            <p className="mt-6 text-lg leading-8 text-[#CFCFE0] max-w-2xl">{h.subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/${locale}/downloads`} className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-5 py-3 font-medium text-white hover:bg-[#7C4FE3] transition-colors shadow-[0_0_0_1px_rgba(139,92,246,.4),0_12px_40px_rgba(139,92,246,.25)]">
                {h.ctaDesktop} <Arrow />
              </Link>
              <Link href={`/${locale}/docs`} className="inline-flex items-center gap-2 rounded-lg border border-[#3A3B58] bg-white/[0.03] px-5 py-3 font-medium text-[#F5F5FA] hover:bg-white/[0.06] transition-colors">
                {common.seeDocs}
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#A8A8BE]">
              {[pick(locale,{en:"Live transcription",fr:"Transcription en direct",ar:"نسخ مباشر",it:"Trascrizione live","zh-CN":"实时转写"}),
                pick(locale,{en:"Real-time translation",fr:"Traduction en temps réel",ar:"ترجمة فورية",it:"Traduzione in tempo reale","zh-CN":"实时翻译"}),
                pick(locale,{en:"AI meeting notes",fr:"Notes IA de réunion",ar:"ملاحظات اجتماعات بالذكاء الاصطناعي",it:"Note riunione IA","zh-CN":"AI 会议笔记"}),
                pick(locale,{en:"Local-first control",fr:"Contrôle local d’abord",ar:"تحكم محلي أولًا",it:"Controllo locale-first","zh-CN":"本地优先控制"})].map((t) => (
                <span key={t} className="inline-flex items-center gap-2"><CheckCircle2 className="size-4 text-[#A78BFA]" />{t}</span>
              ))}
            </div>
            <p className="mt-5 text-sm text-[#8D8DA5]">{common.availableAtLaunch}</p>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-b from-[#8B5CF6]/20 to-transparent blur-2xl -z-10" />
            <div className="rounded-2xl border border-[#3A3B58] bg-[#121324] shadow-2xl shadow-black/40 overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#2A2B42] px-4 py-3 bg-[#15162A]">
                <div className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-[#FF5F57]"/><span className="size-2.5 rounded-full bg-[#FEBC2E]"/><span className="size-2.5 rounded-full bg-[#28C840]"/></div>
                <div className="text-xs text-[#A8A8BE]">Tarjuman Desktop</div>
                <div className="text-[11px] rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-2 py-0.5 text-[#C4B5FD]">{pick(locale,{en:"Live meeting",fr:"Réunion en direct",ar:"اجتماع مباشر",it:"Riunione live","zh-CN":"实时会议"})}</div>
              </div>
              <img src="/screenshots/desktop-overview.png" alt={pick(locale,{en:"Tarjuman desktop meeting workspace showing transcript, translation, and notes",fr:"Espace de réunion desktop Tarjuman avec transcription, traduction et notes",ar:"مساحة اجتماع Tarjuman على سطح المكتب تعرض النسخ والترجمة والملاحظات",it:"Workspace riunione desktop Tarjuman con trascrizione, traduzione e note","zh-CN":"Tarjuman 桌面会议工作区，显示转写、翻译和笔记"})} className="w-full h-auto" />
            </div>
            <div className="absolute -bottom-5 -left-3 sm:-left-6 w-36 sm:w-44 rounded-2xl border border-[#3A3B58] bg-[#121324] shadow-2xl p-3 hidden md:block">
              <div className="rounded-xl bg-[#1C1D33] p-3 border border-[#2A2B42]">
                <div className="flex items-center gap-2 text-[11px] text-[#A78BFA] mb-2"><Smartphone className="size-3.5"/>{pick(locale,{en:"Mobile",fr:"Mobile",ar:"الجوال",it:"Mobile","zh-CN":"移动端"})}</div>
                <div className="space-y-2">
                  <div className="h-2 rounded bg-[#8B5CF6]/30 w-full"/>
                  <div className="h-2 rounded bg-white/10 w-4/5"/>
                  <div className="h-8 rounded-lg bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 flex items-center justify-center text-[10px] text-[#C4B5FD]">{pick(locale,{en:"Record",fr:"Enregistrer",ar:"تسجيل",it:"Registra","zh-CN":"录制"})}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-6 text-xs text-[#8D8DA5]">{pick(locale,{en:"Product interface screenshot. AI outputs and provider results depend on configuration and model/provider behavior.",fr:"Capture de l’interface produit. Les résultats IA dépendent de la configuration et du fournisseur/modèle.",ar:"لقطة شاشة لواجهة المنتج. تعتمد مخرجات الذكاء الاصطناعي على الإعداد والمزوّد/النموذج.",it:"Screenshot dell’interfaccia prodotto. I risultati IA dipendono da configurazione e provider/modello.","zh-CN":"产品界面截图。AI 输出与提供方结果取决于配置及模型/提供方行为。"})}</p>
      </section>

      <section className="py-14 md:py-20 border-t border-[#2A2B42]">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-[#A78BFA] mb-3">{h.problemEyebrow}</p>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{h.problemTitle}</h2>
          <p className="mt-4 text-[#B8B8CC] leading-7 text-lg">{h.problemBody}</p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { icon: Waves, title: pick(locale,{en:"Capture the conversation",fr:"Captez la conversation",ar:"التقط المحادثة",it:"Cattura la conversazione","zh-CN":"捕获对话"}), body: pick(locale,{en:"Record meetings and follow speech with a clear, timestamped transcript.",fr:"Enregistrez les réunions et suivez la parole avec une transcription horodatée claire.",ar:"سجّل الاجتماعات وتابع الكلام بنسخ واضح ومؤرخ زمنيًا.",it:"Registra riunioni e segui il parlato con una trascrizione chiara e con timestamp.","zh-CN":"录制会议并通过清晰带时间戳的转写跟进语音。"}) },
            { icon: Globe2, title: pick(locale,{en:"Understand across languages",fr:"Comprenez entre langues",ar:"افهم عبر اللغات",it:"Comprendi tra lingue","zh-CN":"跨语言理解"}), body: pick(locale,{en:"Keep original and translated meaning side by side during multilingual discussions.",fr:"Gardez l’original et la traduction côte à côte pendant les échanges multilingues.",ar:"احتفظ بالأصل والمعنى المترجم جنبًا إلى جنب أثناء النقاشات متعددة اللغات.",it:"Mantieni originale e traduzione affiancati durante discussioni multilingue.","zh-CN":"在多语言讨论中并排保留原文与译文含义。"}) },
            { icon: FileText, title: pick(locale,{en:"Leave with clear outcomes",fr:"Repartez avec des décisions claires",ar:"اخرج بنتائج واضحة",it:"Esci con risultati chiari","zh-CN":"带着清晰结果离开"}), body: pick(locale,{en:"Turn meeting content into structured notes, summaries, and action items.",fr:"Transformez le contenu en notes structurées, résumés et actions.",ar:"حوّل محتوى الاجتماع إلى ملاحظات منظمة وملخصات وبنود عمل.",it:"Trasforma il contenuto in note strutturate, riepiloghi e azioni.","zh-CN":"将会议内容转化为结构化笔记、摘要和行动项。"}) },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
              <div className="flex size-10 items-center justify-center rounded-lg bg-[#8B5CF6]/15 text-[#A78BFA]"><c.icon className="size-5"/></div>
              <h3 className="mt-4 font-semibold text-lg">{c.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#B8B8CC]">{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-14 md:py-20 border-t border-[#2A2B42]">
        <div className="grid gap-10 lg:grid-cols-2 items-center">
          <div>
            <p className="text-sm font-medium text-[#A78BFA] mb-3">{h.featEyebrow}</p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{h.featTitle}</h2>
            <p className="mt-4 text-[#B8B8CC] leading-7">{pick(locale,{en:"A professional workspace for the full meeting lifecycle: before, during, and after the conversation.",fr:"Un espace professionnel pour tout le cycle de réunion : avant, pendant et après.",ar:"مساحة عمل احترافية لدورة الاجتماع الكاملة: قبل وأثناء وبعد المحادثة.",it:"Uno spazio professionale per l’intero ciclo riunione: prima, durante e dopo.","zh-CN":"覆盖会议全生命周期的专业工作区：会前、会中与会后。"})}</p>
            <div className="mt-8 space-y-5">
              {[
                { icon: Mic, title: h.f1t, body: h.f1b },
                { icon: Languages, title: h.f2t, body: h.f2b },
                { icon: FileText, title: h.f3t, body: h.f3b },
                { icon: Shield, title: h.f4t, body: h.f4b },
              ].map((f) => (
                <div key={f.title} className="flex gap-4">
                  <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#8B5CF6]/15 text-[#A78BFA]"><f.icon className="size-5"/></div>
                  <div>
                    <h3 className="font-semibold">{f.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-[#B8B8CC]">{f.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-[#2A2B42] bg-[#15162A] overflow-hidden shadow-xl">
            <img src="/screenshots/desktop-overview.png" alt={h.featTitle} className="w-full h-auto" />
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20 border-t border-[#2A2B42]">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-[#A78BFA] mb-3">{pick(locale,{en:"Interactive demo",fr:"Démo interactive",ar:"عرض تفاعلي",it:"Demo interattiva","zh-CN":"交互式演示"})}</p>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{pick(locale,{en:"See the meeting flow, clearly",fr:"Visualisez le flux de réunion, clairement",ar:"شاهد تدفق الاجتماع بوضوح",it:"Vedi il flusso della riunione, con chiarezza","zh-CN":"清晰查看会议流程"})}</h2>
          <p className="mt-4 text-[#B8B8CC] leading-7">{pick(locale,{en:"An illustrative example showing how transcript, translation, and notes appear together. Actual results depend on audio quality, language, and configured providers.",fr:"Exemple illustratif montrant transcription, traduction et notes ensemble. Les résultats réels dépendent de l’audio, de la langue et des fournisseurs configurés.",ar:"مثال توضيحي يوضح كيف تظهر النسخة والترجمة والملاحظات معًا. تعتمد النتائج الفعلية على جودة الصوت واللغة والمزودين المُعدّين.",it:"Esempio illustrativo di trascrizione, traduzione e note insieme. I risultati reali dipendono da audio, lingua e provider configurati.","zh-CN":"展示转写、翻译和笔记如何协同呈现的示例。实际结果取决于音频质量、语言和已配置提供方。"})}</p>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1fr]">
          <DemoPanel locale={locale} />
          <NotesPanel locale={locale} />
        </div>
        <p className="mt-4 text-xs text-[#8D8DA5]">{pick(locale,{en:"Illustrative demo content — not a live recording or performance claim.",fr:"Contenu de démo illustratif — ni enregistrement réel ni promesse de performance.",ar:"محتوى عرض توضيحي — ليس تسجيلًا مباشرًا ولا ادعاء أداء.",it:"Contenuto demo illustrativo — non una registrazione live né una promessa di prestazioni.","zh-CN":"示例演示内容——非实时录音，也非性能承诺。"})}</p>
      </section>

      <section className="py-14 md:py-20 border-t border-[#2A2B42]">
        <div className="grid gap-10 lg:grid-cols-2 items-center">
          <div className="order-2 lg:order-1 grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#2A2B42] bg-[#15162A] p-4">
              <div className="flex items-center gap-2 text-sm text-[#A78BFA] mb-3"><Monitor className="size-4"/>{h.desktop}</div>
              <img src="/screenshots/desktop-overview.png" alt={h.desktop} className="w-full rounded-lg border border-[#2A2B42]" />
              <p className="mt-3 text-xs text-[#A8A8BE] leading-5">{pick(locale,{en:"Meeting library, live workspace, notes and exports.",fr:"Bibliothèque, espace live, notes et exports.",ar:"مكتبة الاجتماعات ومساحة العمل المباشرة والملاحظات والتصدير.",it:"Libreria riunioni, workspace live, note ed export.","zh-CN":"会议库、实时工作区、笔记与导出。"})}</p>
            </div>
            <div className="rounded-2xl border border-[#2A2B42] bg-[#15162A] p-4 mt-8">
              <div className="flex items-center gap-2 text-sm text-[#A78BFA] mb-3"><Smartphone className="size-4"/>{h.mobile}</div>
              <div className="rounded-xl border border-[#2A2B42] bg-[#0F1020] p-4 min-h-[180px] flex flex-col justify-between">
                <div>
                  <div className="text-xs text-[#8D8DA5]">{pick(locale,{en:"Tarjuman Mobile",fr:"Tarjuman Mobile",ar:"Tarjuman للجوال",it:"Tarjuman Mobile","zh-CN":"Tarjuman 移动端"})}</div>
                  <div className="mt-3 text-sm font-medium">{pick(locale,{en:"Client meeting",fr:"Réunion client",ar:"اجتماع عميل",it:"Riunione cliente","zh-CN":"客户会议"})}</div>
                  <div className="mt-2 text-xs text-[#B8B8CC] leading-5">{pick(locale,{en:"Transcript and translation ready to review on the go.",fr:"Transcription et traduction prêtes à relire en mobilité.",ar:"النسخ والترجمة جاهزان للمراجعة أثناء التنقل.",it:"Trascrizione e traduzione pronte da rivedere ovunque.","zh-CN":"转写与翻译可随时查看。"})}</div>
                </div>
                <div className="mt-4 h-9 rounded-lg bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 flex items-center justify-center text-xs text-[#C4B5FD]">{pick(locale,{en:"Open record",fr:"Ouvrir l’enregistrement",ar:"فتح السجل",it:"Apri registrazione","zh-CN":"打开记录"})}</div>
              </div>
              <p className="mt-3 text-xs text-[#A8A8BE] leading-5">{pick(locale,{en:"Capture and review meetings away from your desk.",fr:"Capturez et relisez les réunions en mobilité.",ar:"التقط الاجتماعات وراجعها بعيدًا عن المكتب.",it:"Cattura e rivedi riunioni ovunque.","zh-CN":"离开桌面也能采集和回顾会议。"})}</p>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <p className="text-sm font-medium text-[#A78BFA] mb-3">{h.platformsEyebrow}</p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{h.platformsTitle}</h2>
            <p className="mt-4 text-[#B8B8CC] leading-7">{h.platformsBody}</p>
            <div className="mt-8 flex gap-3">
              <Link href={`/${locale}/desktop`} className="inline-flex items-center gap-2 rounded-lg border border-[#3A3B58] px-4 py-2.5 text-sm hover:bg-white/[0.04]">{h.desktop} <Arrow /></Link>
              <Link href={`/${locale}/mobile`} className="inline-flex items-center gap-2 rounded-lg border border-[#3A3B58] px-4 py-2.5 text-sm hover:bg-white/[0.04]">{h.mobile} <Arrow /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20 border-t border-[#2A2B42]">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/60 p-8">
            <p className="text-sm font-medium text-[#A78BFA] mb-3">{pick(locale,{en:"Offline / cloud",fr:"Local / cloud",ar:"محلي / سحابي",it:"Locale / cloud","zh-CN":"离线 / 云端"})}</p>
            <h2 className="text-2xl font-semibold tracking-tight">{pick(locale,{en:"Choose the processing model that fits",fr:"Choisissez le modèle de traitement adapté",ar:"اختر نموذج المعالجة المناسب",it:"Scegli il modello di elaborazione adatto","zh-CN":"选择适合的处理模式"})}</h2>
            <div className="mt-6 space-y-4">
              <div className="rounded-xl border border-[#2A2B42] p-4">
                <div className="font-medium">{pick(locale,{en:"Local / offline-oriented",fr:"Local / orienté hors ligne",ar:"محلي / موجه للعمل دون اتصال",it:"Locale / orientato offline","zh-CN":"本地/离线倾向"})}</div>
                <p className="mt-1 text-sm text-[#B8B8CC] leading-6">{pick(locale,{en:"Useful when control and local workflows matter. Availability depends on configured local engines and device capabilities.",fr:"Utile quand le contrôle et les flux locaux comptent. Dépend des moteurs locaux et capacités de l’appareil.",ar:"مفيد عندما يهم التحكم وسير العمل المحلي. يعتمد على المحركات المحلية وقدرات الجهاز.",it:"Utile quando contano controllo e flussi locali. Dipende da motori locali e capacità dispositivo.","zh-CN":"适合重视控制与本地流程的场景。可用性取决于已配置本地引擎与设备能力。"})}</p>
              </div>
              <div className="rounded-xl border border-[#2A2B42] p-4">
                <div className="font-medium">{pick(locale,{en:"Cloud providers",fr:"Fournisseurs cloud",ar:"مزودون سحابون",it:"Provider cloud","zh-CN":"云端提供方"})}</div>
                <p className="mt-1 text-sm text-[#B8B8CC] leading-6">{pick(locale,{en:"Useful when you choose a managed provider for transcription, translation, or summaries. Data handling depends on the selected provider.",fr:"Utile quand vous choisissez un fournisseur géré. Le traitement des données dépend du fournisseur choisi.",ar:"مفيد عند اختيار مزود مُدار. تعتمد معالجة البيانات على المزود المختار.",it:"Utile quando scegli un provider gestito. Il trattamento dati dipende dal provider selezionato.","zh-CN":"适合选择托管提供方的场景。数据处理取决于所选提供方。"})}</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/60 p-8">
            <p className="text-sm font-medium text-[#A78BFA] mb-3">{pick(locale,{en:"Languages",fr:"Langues",ar:"اللغات",it:"Lingue","zh-CN":"语言"})}</p>
            <h2 className="text-2xl font-semibold tracking-tight">{pick(locale,{en:"Built for multilingual teams",fr:"Conçu pour les équipes multilingues",ar:"مصمم للفرق متعددة اللغات",it:"Pensato per team multilingue","zh-CN":"为多语言团队打造"})}</h2>
            <p className="mt-3 text-sm text-[#B8B8CC] leading-6">{pick(locale,{en:"Interface language is independent from spoken and translation languages.",fr:"La langue d’interface est indépendante des langues parlées et traduites.",ar:"لغة الواجهة مستقلة عن لغات الكلام والترجمة.",it:"La lingua interfaccia è indipendente da lingue parlate e traduzione.","zh-CN":"界面语言独立于口语与翻译语言。"})}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {[
                {l:"English",n:"English"},{l:"Français",n:"French"},{l:"العربية",n:"Arabic"},{l:"Italiano",n:"Italian"},{l:"简体中文",n:"Chinese (Simplified)"}
              ].map((x) => (
                <span key={x.l} className="rounded-full border border-[#3A3B58] bg-white/[0.03] px-3 py-1.5 text-sm text-[#E8E8F2]">{x.l}</span>
              ))}
            </div>
            <p className="mt-6 text-sm text-[#B8B8CC] leading-6">{pick(locale,{en:"Speech recognition and translation language availability depends on the selected provider/model configuration. The interface architecture is extensible to more languages, including Darija and Tamazight.",fr:"La disponibilité des langues de reconnaissance/traduction dépend du fournisseur/modèle. L’architecture est extensible à d’autres langues, dont le darija et le tamazight.",ar:"يعتمد توفر لغات التعرف على الكلام والترجمة على إعداد المزود/النموذج. بنية الواجهة قابلة للتوسع إلى لغات أخرى بما فيها الدارجة والأمازيغية.",it:"La disponibilità di riconoscimento/traduzione dipende da provider/modello. L’architettura è estendibile ad altre lingue, incluse darija e tamazight.","zh-CN":"语音识别与翻译语言可用性取决于所选提供方/模型。界面架构可扩展到更多语言，包括达里贾语和塔马齐格特语。"})}</p>
            <Link href={`/${locale}/languages`} className="mt-6 inline-flex items-center gap-2 text-sm text-[#C4B5FD] hover:text-white">{pick(locale,{en:"See language details",fr:"Voir les détails des langues",ar:"عرض تفاصيل اللغات",it:"Vedi dettagli lingue","zh-CN":"查看语言详情"})} <Arrow /></Link>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20 border-t border-[#2A2B42]">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-[#A78BFA] mb-3">{h.useCases}</p>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{pick(locale,{en:"Useful where language should not block work",fr:"Utile là où la langue ne doit pas bloquer le travail",ar:"مفيد حيث لا ينبغي أن تعيق اللغة العمل",it:"Utile dove la lingua non deve bloccare il lavoro","zh-CN":"让语言不再阻碍工作"})}</h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {[
            { t: h.uc1, b: h.uc1b, href: `/${locale}/use-cases#business` },
            { t: h.uc2, b: h.uc2b, href: `/${locale}/use-cases#teams` },
            { t: h.uc3, b: h.uc3b, href: `/${locale}/use-cases#education` },
            { t: h.uc4, b: h.uc4b, href: `/${locale}/use-cases#support` },
          ].map((c) => (
            <Link key={c.t} href={c.href} className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/50 p-6 hover:border-[#8B5CF6]/35 hover:bg-[#17182D] transition-colors">
              <h3 className="font-semibold">{c.t}</h3>
              <p className="mt-2 text-sm leading-6 text-[#B8B8CC]">{c.b}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm text-[#C4B5FD]">{common.learnMore} <Arrow className="size-3.5" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="py-14 md:py-20 border-t border-[#2A2B42]">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-[#A78BFA] mb-3">FAQ</p>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{h.faqTitle}</h2>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {[1,2,3,4].map((i) => {
            const q = h[`faq${i}q` as keyof typeof h] as string;
            const a = h[`faq${i}a` as keyof typeof h] as string;
            return (
              <details key={i} className="group rounded-2xl border border-[#2A2B42] bg-[#15162A]/50 p-6">
                <summary className="cursor-pointer list-none font-medium pr-6 flex items-start justify-between gap-4">
                  <span>{q}</span>
                  <span className="text-[#A78BFA] group-open:rotate-45 transition-transform text-xl leading-none">+</span>
                </summary>
                <p className="mt-3 text-sm leading-6 text-[#B8B8CC]">{a}</p>
              </details>
            );
          })}
        </div>
        <Link href={`/${locale}/faq`} className="mt-6 inline-flex items-center gap-2 text-sm text-[#C4B5FD] hover:text-white">{pick(locale,{en:"See all FAQs",fr:"Voir toutes les FAQ",ar:"عرض كل الأسئلة الشائعة",it:"Vedi tutte le FAQ","zh-CN":"查看全部常见问题"})} <Arrow /></Link>
      </section>

      <section className="py-16 md:py-20 border-t border-[#2A2B42]">
        <div className="rounded-3xl border border-[#8B5CF6]/25 bg-gradient-to-br from-[#8B5CF6]/14 via-[#15162A] to-[#15162A] p-8 md:p-12">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl max-w-3xl">{h.ctaBottom}</h2>
          <p className="mt-4 text-[#CFCFE0] max-w-2xl leading-7">{h.ctaBottomBody}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/${locale}/downloads`} className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-5 py-3 font-medium text-white hover:bg-[#7C4FE3] transition-colors">{common.comingSoon}</Link>
            <Link href={`/${locale}/contact`} className="inline-flex items-center gap-2 rounded-lg border border-[#3A3B58] bg-white/[0.03] px-5 py-3 font-medium hover:bg-white/[0.06] transition-colors">{pick(locale,{en:"Contact",fr:"Contact",ar:"تواصل",it:"Contatto","zh-CN":"联系"})}</Link>
          </div>
        </div>
      </section>
    </>
  );
}

function DemoPanel({ locale }: { locale: Locale }) {
  const lines = {
    en: {
      title: "Live transcript & translation", src: "Original (French)", dst: "Translation (English)",
      rows: [
        { t: "00:12", s: "Bonjour à tous, merci d'être présents pour cette réunion.", d: "Hello everyone, thank you for joining this meeting." },
        { t: "00:18", s: "Nous devons confirmer les prochaines étapes du projet.", d: "We need to confirm the next steps for the project." },
        { t: "00:25", s: "Je peux résumer les décisions après l'appel.", d: "I can summarize the decisions after the call." },
      ],
      note: "Example output"
    },
    fr: {
      title: "Transcription et traduction en direct", src: "Original (anglais)", dst: "Traduction (français)",
      rows: [
        { t: "00:12", s: "Hello everyone, thank you for joining this meeting.", d: "Bonjour à tous, merci d’avoir rejoint cette réunion." },
        { t: "00:18", s: "We need to confirm the next steps for the project.", d: "Nous devons confirmer les prochaines étapes du projet." },
        { t: "00:25", s: "I can summarize the decisions after the call.", d: "Je peux résumer les décisions après l’appel." },
      ],
      note: "Exemple de résultat"
    },
    ar: {
      title: "نسخ وترجمة مباشرة", src: "الأصل (الإنجليزية)", dst: "الترجمة (العربية)",
      rows: [
        { t: "00:12", s: "Hello everyone, thank you for joining this meeting.", d: "مرحبًا بالجميع، شكرًا لانضمامكم إلى هذا الاجتماع." },
        { t: "00:18", s: "We need to confirm the next steps for the project.", d: "نحتاج إلى تأكيد الخطوات التالية للمشروع." },
        { t: "00:25", s: "I can summarize the decisions after the call.", d: "يمكنني تلخيص القرارات بعد المكالمة." },
      ],
      note: "مثال على المخرجات"
    },
    it: {
      title: "Trascrizione e traduzione live", src: "Originale (inglese)", dst: "Traduzione (italiano)",
      rows: [
        { t: "00:12", s: "Hello everyone, thank you for joining this meeting.", d: "Ciao a tutti, grazie per aver partecipato a questa riunione." },
        { t: "00:18", s: "We need to confirm the next steps for the project.", d: "Dobbiamo confermare i prossimi passi del progetto." },
        { t: "00:25", s: "I can summarize the decisions after the call.", d: "Posso riassumere le decisioni dopo la chiamata." },
      ],
      note: "Esempio di output"
    },
    "zh-CN": {
      title: "实时转写与翻译", src: "原文（英语）", dst: "译文（中文）",
      rows: [
        { t: "00:12", s: "Hello everyone, thank you for joining this meeting.", d: "大家好，感谢参加本次会议。" },
        { t: "00:18", s: "We need to confirm the next steps for the project.", d: "我们需要确认项目的下一步。" },
        { t: "00:25", s: "I can summarize the decisions after the call.", d: "会后我可以总结各项决定。" },
      ],
      note: "示例输出"
    },
  }[locale];
  return (
    <div className="rounded-2xl border border-[#2A2B42] bg-[#15162A] overflow-hidden">
      <div className="flex items-center justify-between border-b border-[#2A2B42] px-4 py-3">
        <div className="text-sm font-medium">{lines.title}</div>
        <span className="text-[11px] rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-2 py-0.5 text-[#C4B5FD]">{lines.note}</span>
      </div>
      <div className="grid grid-cols-2 text-xs text-[#A8A8BE] border-b border-[#2A2B42]">
        <div className="px-4 py-2 border-r border-[#2A2B42]">{lines.src}</div>
        <div className="px-4 py-2">{lines.dst}</div>
      </div>
      {lines.rows.map((r) => (
        <div key={r.t} className="grid grid-cols-2 border-b border-[#2A2B42] last:border-b-0">
          <div className="px-4 py-4 border-r border-[#2A2B42]"><span className="text-[11px] text-[#8D8DA5] block mb-1">{r.t}</span><p className="text-sm leading-6 text-[#E8E8F2]">{r.s}</p></div>
          <div className="px-4 py-4"><span className="text-[11px] text-[#8D8DA5] block mb-1">{r.t}</span><p className="text-sm leading-6 text-[#CFCFE0]">{r.d}</p></div>
        </div>
      ))}
    </div>
  );
}

function NotesPanel({ locale }: { locale: Locale }) {
  const c = {
    en: { title: "AI notes", badge: "Illustrative", s: "Summary", sBody: "The team reviewed project status and confirmed next steps. A follow-up summary will be shared after the call.", a: "Action items", items: ["Confirm next project steps", "Share decision summary after the call", "Assign owners for follow-up tasks"] },
    fr: { title: "Notes IA", badge: "Illustratif", s: "Résumé", sBody: "L’équipe a revu l’état du projet et confirmé les prochaines étapes. Un résumé sera partagé après l’appel.", a: "Actions", items: ["Confirmer les prochaines étapes", "Partager le résumé des décisions", "Assigner les responsables du suivi"] },
    ar: { title: "ملاحظات الذكاء الاصطناعي", badge: "توضيحي", s: "الملخص", sBody: "راجع الفريق حالة المشروع وأكد الخطوات التالية. ستتم مشاركة ملخص بعد المكالمة.", a: "بنود العمل", items: ["تأكيد خطوات المشروع التالية", "مشاركة ملخص القرارات بعد المكالمة", "تعيين مسؤولين لمهام المتابعة"] },
    it: { title: "Note IA", badge: "Illustrativo", s: "Riepilogo", sBody: "Il team ha rivisto lo stato del progetto e confermato i prossimi passi. Un riepilogo sarà condiviso dopo la chiamata.", a: "Azioni", items: ["Confermare i prossimi passi", "Condividere il riepilogo decisioni", "Assegnare responsabili follow-up"] },
    "zh-CN": { title: "AI 笔记", badge: "示例", s: "摘要", sBody: "团队回顾了项目状态并确认了下一步。会后将分享跟进摘要。", a: "行动项", items: ["确认项目下一步", "会后分享决策摘要", "为跟进任务指定负责人"] },
  }[locale];
  return (
    <div className="rounded-2xl border border-[#2A2B42] bg-[#15162A] overflow-hidden">
      <div className="flex items-center justify-between border-b border-[#2A2B42] px-4 py-3">
        <div className="text-sm font-medium">{c.title}</div>
        <span className="text-[11px] rounded-full border border-[#2A2B42] bg-white/[0.03] px-2 py-0.5 text-[#A8A8BE]">{c.badge}</span>
      </div>
      <div className="p-5 space-y-5">
        <div>
          <div className="text-xs font-medium text-[#A78BFA] mb-2">{c.s}</div>
          <p className="text-sm leading-6 text-[#D8D8E8]">{c.sBody}</p>
        </div>
        <div>
          <div className="text-xs font-medium text-[#A78BFA] mb-2">{c.a}</div>
          <ul className="space-y-2">
            {c.items.map((it) => (
              <li key={it} className="flex gap-2 text-sm text-[#D8D8E8]"><CheckCircle2 className="size-4 mt-0.5 text-[#A78BFA] shrink-0" />{it}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
