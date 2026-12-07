import type { Locale } from "@tarjuman/i18n";

export type PageCard = { title: string; body: string; badge?: string };
export type PageSection = { eyebrow?: string; title: string; body: string; cards?: PageCard[]; bullets?: string[]; note?: string };
export type RichPage = { eyebrow: string; title: string; body: string; sections: PageSection[]; cta?: { label: string; href: string } };
type L<T> = Record<Locale, T>;
export const pick = <T>(locale: Locale, v: L<T>) => v[locale];

const illustrative: L<string> = {
  en: "Illustrative product demonstration. Not a customer testimonial or performance guarantee.",
  fr: "Démonstration illustrative du produit. Ni témoignage client ni garantie de performance.",
  ar: "عرض توضيحي للمنتج. ليس شهادة عميل ولا ضمانًا للأداء.",
  it: "Dimostrazione illustrativa del prodotto. Non è una testimonianza cliente né una garanzia di prestazioni.",
  "zh-CN": "产品示意演示。非客户评价，也非性能保证。",
};

export const site = {
  nav: {
    en: { product: "Product", features: "Features", downloads: "Downloads", docs: "Docs", developers: "Developers", roadmap: "Roadmap", about: "About" },
    fr: { product: "Produit", features: "Fonctionnalités", downloads: "Téléchargements", docs: "Docs", developers: "Développeurs", roadmap: "Feuille de route", about: "À propos" },
    ar: { product: "المنتج", features: "الميزات", downloads: "التنزيلات", docs: "التوثيق", developers: "المطورون", roadmap: "خارطة الطريق", about: "حول" },
    it: { product: "Prodotto", features: "Funzionalità", downloads: "Download", docs: "Documentazione", developers: "Sviluppatori", roadmap: "Roadmap", about: "Informazioni" },
    "zh-CN": { product: "产品", features: "功能", downloads: "下载", docs: "文档", developers: "开发者", roadmap: "路线图", about: "关于" },
  } as L<{product:string;features:string;downloads:string;docs:string;developers:string;roadmap:string;about:string}>,
  footer: {
    en: { product: "Product", resources: "Resources", company: "Company", legal: "Legal", tagline: "Multilingual meeting assistant for live transcription, translation, and notes.", rights: (y:number)=>`© ${y} Tarjuman. All rights reserved.`, attribution: "Portions of Tarjuman are derived from Cicada by wquguru (Apache-2.0). Tarjuman is a derivative work; Cicada is not affiliated with this release." },
    fr: { product: "Produit", resources: "Ressources", company: "Entreprise", legal: "Légal", tagline: "Assistant de réunion multilingue pour la transcription, la traduction et les notes en direct.", rights: (y:number)=>`© ${y} Tarjuman. Tous droits réservés.`, attribution: "Certaines parties de Tarjuman sont dérivées de Cicada par wquguru (Apache-2.0). Tarjuman est une œuvre dérivée ; Cicada n’est pas affilié à cette version." },
    ar: { product: "المنتج", resources: "الموارد", company: "الشركة", legal: "قانوني", tagline: "مساعد اجتماعات متعدد اللغات للنسخ والترجمة والملاحظات المباشرة.", rights: (y:number)=>`© ${y} Tarjuman. جميع الحقوق محفوظة.`, attribution: "أجزاء من ترجمان مشتقة من Cicada بواسطة wquguru (Apache-2.0). ترجمان عمل مشتق؛ وCicada غير تابع لهذا الإصدار." },
    it: { product: "Prodotto", resources: "Risorse", company: "Azienda", legal: "Legale", tagline: "Assistente riunioni multilingue per trascrizione, traduzione e note in tempo reale.", rights: (y:number)=>`© ${y} Tarjuman. Tutti i diritti riservati.`, attribution: "Parti di Tarjuman derivano da Cicada di wquguru (Apache-2.0). Tarjuman è un’opera derivata; Cicada non è affiliata a questa versione." },
    "zh-CN": { product: "产品", resources: "资源", company: "公司", legal: "法律", tagline: "用于实时转写、翻译与笔记的多语言会议助手。", rights: (y:number)=>`© ${y} Tarjuman。保留所有权利。`, attribution: "Tarjuman 的部分内容源自 wquguru 的 Cicada（Apache-2.0）。Tarjuman 是衍生作品；Cicada 与本版本无关联。" },
  } as L<{product:string;resources:string;company:string;legal:string;tagline:string;rights:(y:number)=>string;attribution:string}>,
  common: {
    en: { comingSoon: "Coming soon", seeAvailability: "See availability", exploreFeatures: "Explore features", contactUs: "Contact us", learnMore: "Learn more", availableAtLaunch: "Free to use at launch", illustrative: illustrative.en, seeDocs: "See documentation" },
    fr: { comingSoon: "Bientôt disponible", seeAvailability: "Voir la disponibilité", exploreFeatures: "Explorer les fonctionnalités", contactUs: "Nous contacter", learnMore: "En savoir plus", availableAtLaunch: "Gratuit au lancement", illustrative: illustrative.fr, seeDocs: "Voir la documentation" },
    ar: { comingSoon: "قريبًا", seeAvailability: "عرض التوفر", exploreFeatures: "استكشف الميزات", contactUs: "تواصل معنا", learnMore: "اعرف المزيد", availableAtLaunch: "مجاني عند الإطلاق", illustrative: illustrative.ar, seeDocs: "عرض التوثيق" },
    it: { comingSoon: "Prossimamente", seeAvailability: "Vedi disponibilità", exploreFeatures: "Esplora funzionalità", contactUs: "Contattaci", learnMore: "Scopri di più", availableAtLaunch: "Gratuito al lancio", illustrative: illustrative.it, seeDocs: "Vedi documentazione" },
    "zh-CN": { comingSoon: "即将推出", seeAvailability: "查看可用性", exploreFeatures: "探索功能", contactUs: "联系我们", learnMore: "了解更多", availableAtLaunch: "上线时免费使用", illustrative: illustrative["zh-CN"], seeDocs: "查看文档" },
  } as L<{comingSoon:string;seeAvailability:string;exploreFeatures:string;contactUs:string;learnMore:string;availableAtLaunch:string;illustrative:string;seeDocs:string}>,
  home: {
    en: { badge:"Multilingual meeting intelligence", title:"Understand every conversation.", subtitle:"Tarjuman helps teams capture speech, follow live translation, and leave meetings with clear notes — in a professional, local-first workspace.", ctaDesktop:"Download for desktop", problemEyebrow:"The problem", problemTitle:"Language barriers slow real work down", problemBody:"Important details get lost when meetings cross languages. Tarjuman keeps speech, translation, and notes in one place so teams can stay aligned.", featEyebrow:"Core features", featTitle:"Everything you need during and after a meeting", f1t:"Live transcription", f1b:"Capture speech into timestamped segments you can follow in real time.", f2t:"Real-time translation", f2b:"Read original and translated text side by side while the conversation continues.", f3t:"AI meeting notes", f3b:"Turn transcripts into structured summaries and action items.", f4t:"Local-first control", f4b:"Keep data handling and AI provider choices visible and configurable.", platformsEyebrow:"Desktop & mobile", platformsTitle:"One product experience, across your devices", platformsBody:"Use Tarjuman on desktop for focused meeting work, and on mobile to capture and review on the go. Downloads will be available after verified packaging.", desktop:"Desktop", mobile:"Mobile", useCases:"Use cases", uc1:"International business meetings", uc1b:"Keep multilingual stakeholders aligned in real time.", uc2:"Remote multilingual teams", uc2b:"Make daily collaboration clearer across languages.", uc3:"Interviews & education", uc3b:"Capture and review spoken content with context.", uc4:"Client communication & support", uc4b:"Understand and respond with confidence.", faqTitle:"Frequently asked questions", faq1q:"Is Tarjuman free?", faq1a:"Tarjuman is planned to be free to use at launch. Packaging and release availability will be published when verified.", faq2q:"Which languages are supported?", faq2a:"The interface supports English, French, Arabic, Italian, and Simplified Chinese. Speech recognition and translation language availability depends on configured providers/models.", faq3q:"Is my data sent to the cloud?", faq3a:"It depends on your configuration. Tarjuman is local-first and supports configurable local or cloud AI providers; data handling is shown clearly in product settings.", faq4q:"When will downloads be available?", faq4a:"Desktop and mobile downloads are marked Coming Soon until packaging, signing, and store/release verification are complete.", ctaBottom:"Ready to understand every conversation?", ctaBottomBody:"Follow the product launch and explore the workflow Tarjuman is building for multilingual meetings." },
    fr: { badge:"Intelligence de réunion multilingue", title:"Comprenez chaque conversation.", subtitle:"Tarjuman aide les équipes à capter la parole, suivre la traduction en direct et quitter la réunion avec des notes claires — dans un espace professionnel, local d’abord.", ctaDesktop:"Télécharger pour desktop", problemEyebrow:"Le problème", problemTitle:"Les barrières linguistiques ralentissent le travail réel", problemBody:"Des détails importants se perdent quand les réunions traversent les langues. Tarjuman réunit parole, traduction et notes pour garder l’alignement.", featEyebrow:"Fonctionnalités clés", featTitle:"Tout ce qu’il faut pendant et après une réunion", f1t:"Transcription en direct", f1b:"Capturez la parole en segments horodatés à suivre en temps réel.", f2t:"Traduction en temps réel", f2b:"Lisez l’original et la traduction côte à côte pendant la conversation.", f3t:"Notes de réunion IA", f3b:"Transformez les transcriptions en résumés structurés et actions.", f4t:"Contrôle local d’abord", f4b:"Gardez la gestion des données et les choix IA visibles et configurables.", platformsEyebrow:"Desktop et mobile", platformsTitle:"Une même expérience produit, sur vos appareils", platformsBody:"Utilisez Tarjuman sur desktop pour le travail de réunion, et sur mobile pour capter et relire en déplacement. Les téléchargements seront disponibles après validation.", desktop:"Desktop", mobile:"Mobile", useCases:"Cas d’usage", uc1:"Réunions business internationales", uc1b:"Alignez les parties prenantes multilingues en temps réel.", uc2:"Équipes distantes multilingues", uc2b:"Rendez la collaboration quotidienne plus claire entre langues.", uc3:"Entretiens et éducation", uc3b:"Capturez et relisez le contenu oral avec contexte.", uc4:"Communication client et support", uc4b:"Comprenez et répondez avec confiance.", faqTitle:"Questions fréquentes", faq1q:"Tarjuman est-il gratuit ?", faq1a:"Tarjuman prévoit d’être gratuit au lancement. La disponibilité sera publiée après vérification.", faq2q:"Quelles langues sont prises en charge ?", faq2a:"L’interface prend en charge anglais, français, arabe, italien et chinois simplifié. La disponibilité reconnaissance/traduction dépend des fournisseurs/modèles configurés.", faq3q:"Mes données sont-elles envoyées au cloud ?", faq3a:"Cela dépend de votre configuration. Tarjuman est local d’abord et prend en charge des fournisseurs IA locaux ou cloud configurables ; le traitement est affiché clairement.", faq4q:"Quand les téléchargements seront-ils disponibles ?", faq4a:"Les téléchargements desktop et mobile sont indiqués « Bientôt disponible » jusqu’à validation du packaging, de la signature et de la publication.", ctaBottom:"Prêt à comprendre chaque conversation ?", ctaBottomBody:"Suivez le lancement et découvrez le flux que Tarjuman construit pour les réunions multilingues." },
    ar: { badge:"ذكاء الاجتماعات متعدد اللغات", title:"افهم كل محادثة.", subtitle:"يساعد Tarjuman الفرق على التقاط الكلام، ومتابعة الترجمة المباشرة، والخروج من الاجتماعات بملاحظات واضحة — في مساحة عمل احترافية محلية أولًا.", ctaDesktop:"تنزيل لسطح المكتب", problemEyebrow:"المشكلة", problemTitle:"حواجز اللغة تبطئ العمل الحقيقي", problemBody:"تضيع التفاصيل المهمة عندما تعبر الاجتماعات اللغات. يحافظ Tarjuman على الكلام والترجمة والملاحظات في مكان واحد ليبقى الفريق متوافقًا.", featEyebrow:"الميزات الأساسية", featTitle:"كل ما تحتاجه أثناء الاجتماع وبعده", f1t:"نسخ مباشر", f1b:"التقط الكلام في مقاطع زمنية يمكنك متابعتها في الوقت الحقيقي.", f2t:"ترجمة فورية", f2b:"اقرأ النص الأصلي والمترجم جنبًا إلى جنب أثناء استمرار المحادثة.", f3t:"ملاحظات اجتماع بالذكاء الاصطناعي", f3b:"حوّل النصوص إلى ملخصات منظمة وبنود عمل.", f4t:"تحكم محلي أولًا", f4b:"اجعل معالجة البيانات وخيارات مزود الذكاء الاصطناعي واضحة وقابلة للضبط.", platformsEyebrow:"سطح المكتب والجوال", platformsTitle:"تجربة منتج واحدة عبر أجهزتك", platformsBody:"استخدم Tarjuman على سطح المكتب للعمل المركز على الاجتماعات، وعلى الجوال للالتقاط والمراجعة أثناء التنقل. ستكون التنزيلات متاحة بعد التحقق من الحزم.", desktop:"سطح المكتب", mobile:"الجوال", useCases:"حالات الاستخدام", uc1:"اجتماعات أعمال دولية", uc1b:"حافظ على توافق أصحاب المصلحة متعددي اللغات في الوقت الحقيقي.", uc2:"فرق بعيدة متعددة اللغات", uc2b:"اجعل التعاون اليومي أوضح عبر اللغات.", uc3:"المقابلات والتعليم", uc3b:"التقط المحتوى المنطوق وراجعه مع السياق.", uc4:"تواصل العملاء والدعم", uc4b:"افهم واستجب بثقة.", faqTitle:"الأسئلة الشائعة", faq1q:"هل Tarjuman مجاني؟", faq1a:"من المخطط أن يكون Tarjuman مجانيًا عند الإطلاق. سيتم نشر التوفر بعد التحقق.", faq2q:"ما اللغات المدعومة؟", faq2a:"تدعم الواجهة الإنجليزية والفرنسية والعربية والإيطالية والصينية المبسطة. يعتمد توفر التعرف/الترجمة على المزودين/النماذج المُعدة.", faq3q:"هل تُرسل بياناتي إلى السحابة؟", faq3a:"يعتمد ذلك على إعداداتك. Tarjuman محلي أولًا ويدعم مزودي ذكاء اصطناعي محليين أو سحابيّين قابلين للضبط؛ وتُعرض معالجة البيانات بوضوح.", faq4q:"متى ستكون التنزيلات متاحة؟", faq4a:"تُنشر تنزيلات سطح المكتب والجوال كـ «قريبًا» حتى يكتمل التحقق من الحزم والتوقيع والإصدار.", ctaBottom:"جاهز لفهم كل محادثة؟", ctaBottomBody:"تابع إطلاق المنتج واستكشف سير العمل الذي يبنيه Tarjuman للاجتماعات متعددة اللغات." },
    it: { badge:"Intelligenza riunioni multilingue", title:"Comprendi ogni conversazione.", subtitle:"Tarjuman aiuta i team a catturare il parlato, seguire la traduzione live e chiudere le riunioni con note chiare — in uno spazio professionale locale-first.", ctaDesktop:"Scarica per desktop", problemEyebrow:"Il problema", problemTitle:"Le barriere linguistiche rallentano il lavoro reale", problemBody:"Dettagli importanti si perdono quando le riunioni attraversano le lingue. Tarjuman tiene parlato, traduzione e note in un unico posto.", featEyebrow:"Funzionalità principali", featTitle:"Tutto ciò che serve durante e dopo una riunione", f1t:"Trascrizione live", f1b:"Cattura il parlato in segmenti con timestamp da seguire in tempo reale.", f2t:"Traduzione in tempo reale", f2b:"Leggi originale e traduzione affiancati mentre la conversazione continua.", f3t:"Note riunione IA", f3b:"Trasforma le trascrizioni in riepiloghi strutturati e azioni.", f4t:"Controllo locale-first", f4b:"Mantieni gestione dati e scelte AI visibili e configurabili.", platformsEyebrow:"Desktop e mobile", platformsTitle:"Un’unica esperienza prodotto, su tutti i dispositivi", platformsBody:"Usa Tarjuman su desktop per il lavoro in riunione e su mobile per catturare e rivedere ovunque. I download saranno disponibili dopo verifica.", desktop:"Desktop", mobile:"Mobile", useCases:"Casi d’uso", uc1:"Riunioni business internazionali", uc1b:"Mantieni allineati stakeholder multilingue in tempo reale.", uc2:"Team remoti multilingue", uc2b:"Rendi più chiara la collaborazione quotidiana tra lingue.", uc3:"Interviste e formazione", uc3b:"Cattura e rivedi contenuti parlati con contesto.", uc4:"Comunicazione clienti e supporto", uc4b:"Comprendi e rispondi con sicurezza.", faqTitle:"Domande frequenti", faq1q:"Tarjuman è gratuito?", faq1a:"È previsto che Tarjuman sia gratuito al lancio. La disponibilità sarà pubblicata dopo verifica.", faq2q:"Quali lingue sono supportate?", faq2a:"L’interfaccia supporta inglese, francese, arabo, italiano e cinese semplificato. La disponibilità di riconoscimento/traduzione dipende da provider/modelli configurati.", faq3q:"I miei dati vengono inviati al cloud?", faq3a:"Dipende dalla configurazione. Tarjuman è locale-first e supporta provider AI locali o cloud configurabili; il trattamento è mostrato chiaramente.", faq4q:"Quando saranno disponibili i download?", faq4a:"I download desktop e mobile sono indicati come «Prossimamente» fino al completamento di packaging, firma e verifica rilascio.", ctaBottom:"Pronto a comprendere ogni conversazione?", ctaBottomBody:"Segui il lancio e scopri il flusso che Tarjuman sta costruendo per le riunioni multilingue." },
    "zh-CN": { badge:"多语言会议智能", title:"理解每一次对话。", subtitle:"Tarjuman 帮助团队捕获语音、跟进实时翻译，并带着清晰笔记结束会议——在专业的本地优先工作区中完成。", ctaDesktop:"下载桌面版", problemEyebrow:"问题", problemTitle:"语言障碍拖慢真实工作", problemBody:"当会议跨越语言时，重要细节会丢失。Tarjuman 将语音、翻译和笔记集中在一处，让团队保持一致。", featEyebrow:"核心功能", featTitle:"会议中与会后所需的一切", f1t:"实时转写", f1b:"将语音捕获为带时间戳的片段，实时跟进。", f2t:"实时翻译", f2b:"在对话持续时并排阅读原文与译文。", f3t:"AI 会议笔记", f3b:"将转写整理为结构化摘要和行动项。", f4t:"本地优先控制", f4b:"让数据处理与 AI 提供方选择清晰可见、可配置。", platformsEyebrow:"桌面与移动", platformsTitle:"跨设备的一致产品体验", platformsBody:"在桌面端专注处理会议，在移动端随时采集和回顾。下载将在打包验证后提供。", desktop:"桌面端", mobile:"移动端", useCases:"使用场景", uc1:"国际商务会议", uc1b:"让多语言干系人实时保持一致。", uc2:"远程多语言团队", uc2b:"让日常跨语言协作更清晰。", uc3:"访谈与教育", uc3b:"结合上下文捕获并回顾口语内容。", uc4:"客户沟通与支持", uc4b:"自信理解并回应。", faqTitle:"常见问题", faq1q:"Tarjuman 免费吗？", faq1a:"Tarjuman 计划在上线时免费使用。可用性将在验证后公布。", faq2q:"支持哪些语言？", faq2a:"界面支持英语、法语、阿拉伯语、意大利语和简体中文。语音识别与翻译语言可用性取决于已配置的提供方/模型。", faq3q:"我的数据会发送到云端吗？", faq3a:"取决于你的配置。Tarjuman 本地优先，并支持可配置的本地或云端 AI 提供方；数据处理方式在产品设置中清晰展示。", faq4q:"何时提供下载？", faq4a:"桌面与移动下载在打包、签名和发布验证完成前标记为“即将推出”。", ctaBottom:"准备好理解每一次对话了吗？", ctaBottomBody:"关注产品发布，探索 Tarjuman 正在为多语言会议打造的工作流程。" },
  } as L<Record<string,string>>,
};

function mk(locales: Record<Locale, RichPage>): L<RichPage> { return locales; }

export const pages: Record<string, L<RichPage>> = {
  about: mk({
    en:{eyebrow:"About",title:"Built to make multilingual meetings clearer",body:"Tarjuman is a meeting intelligence product focused on transcription, translation, and clear notes for real conversations across languages.",sections:[
      {eyebrow:"Mission",title:"Understanding should not depend on one language",body:"Tarjuman helps people capture what was said, understand it in their language, and leave with actionable outcomes.",cards:[{title:"Clarity",body:"Make spoken information easy to follow and review."},{title:"Inclusion",body:"Support multilingual participants in the same meeting."},{title:"Control",body:"Keep data handling and AI choices visible."},{title:"Practicality",body:"Focus on real meeting workflows, not demos only."}]},
      {eyebrow:"Product direction",title:"A professional, local-first foundation",body:"Tarjuman is being built as a serious product surface across desktop, mobile, web, and API.",cards:[{title:"Desktop",body:"A focused workspace for live meetings and review."},{title:"Mobile",body:"Capture and review meetings on the go."},{title:"Web",body:"Product information, docs, and public updates."},{title:"API",body:"A documented path for integrations as verified endpoints become available."}]}
    ]},
    fr:{eyebrow:"À propos",title:"Conçu pour rendre les réunions multilingues plus claires",body:"Tarjuman est un produit d’intelligence de réunion axé sur la transcription, la traduction et des notes claires pour les conversations réelles.",sections:[
      {eyebrow:"Mission",title:"La compréhension ne doit pas dépendre d’une seule langue",body:"Tarjuman aide à capturer ce qui a été dit, à le comprendre dans sa langue et à repartir avec des actions concrètes.",cards:[{title:"Clarté",body:"Rendre l’information orale facile à suivre et relire."},{title:"Inclusion",body:"Soutenir les participants multilingues dans une même réunion."},{title:"Contrôle",body:"Rendre visibles la gestion des données et les choix IA."},{title:"Pragmatisme",body:"Se concentrer sur les vrais workflows de réunion."}]},
      {eyebrow:"Direction produit",title:"Une base professionnelle, local d’abord",body:"Tarjuman est construit comme une surface produit sérieuse sur desktop, mobile, web et API.",cards:[{title:"Desktop",body:"Un espace focalisé pour les réunions en direct et la relecture."},{title:"Mobile",body:"Capturer et relire les réunions en mobilité."},{title:"Web",body:"Informations produit, docs et mises à jour publiques."},{title:"API",body:"Un chemin documenté pour les intégrations lorsque les endpoints vérifiés sont disponibles."}]}
    ]},
    ar:{eyebrow:"حول",title:"بُني لجعل الاجتماعات متعددة اللغات أوضح",body:"ترجمان منتج لذكاء الاجتماعات يركز على النسخ والترجمة والملاحظات الواضحة للمحادثات الحقيقية عبر اللغات.",sections:[
      {eyebrow:"المهمة",title:"لا ينبغي أن يعتمد الفهم على لغة واحدة",body:"يساعد ترجمان على التقاط ما قيل وفهمه بلغتك والخروج بنتائج قابلة للتنفيذ.",cards:[{title:"الوضوح",body:"اجعل المعلومات المنطوقة سهلة المتابعة والمراجعة."},{title:"الشمول",body:"ادعم المشاركين متعددي اللغات في الاجتماع نفسه."},{title:"التحكم",body:"أبقِ معالجة البيانات وخيارات الذكاء الاصطناعي مرئية."},{title:"العملية",body:"التركيز على سير عمل الاجتماعات الحقيقي."}]},
      {eyebrow:"اتجاه المنتج",title:"أساس احترافي محلي أولًا",body:"يُبنى ترجمان كسطح منتج جاد عبر سطح المكتب والجوال والويب وواجهة API.",cards:[{title:"سطح المكتب",body:"مساحة مركزة للاجتماعات المباشرة والمراجعة."},{title:"الجوال",body:"التقاط الاجتماعات ومراجعتها أثناء التنقل."},{title:"الويب",body:"معلومات المنتج والوثائق والتحديثات العامة."},{title:"API",body:"مسار موثق للتكاملات عند توفر نقاط نهاية مُتحقق منها."}]}
    ]},
    it:{eyebrow:"Informazioni",title:"Creato per rendere più chiare le riunioni multilingue",body:"Tarjuman è un prodotto di meeting intelligence focalizzato su trascrizione, traduzione e note chiare per conversazioni reali.",sections:[
      {eyebrow:"Missione",title:"La comprensione non deve dipendere da una sola lingua",body:"Tarjuman aiuta a catturare ciò che è stato detto, capirlo nella propria lingua e uscire con azioni concrete.",cards:[{title:"Chiarezza",body:"Rendere le informazioni parlate facili da seguire e rivedere."},{title:"Inclusione",body:"Supportare partecipanti multilingue nella stessa riunione."},{title:"Controllo",body:"Mantenere visibili gestione dati e scelte AI."},{title:"Praticità",body:"Focus sui flussi reali delle riunioni."}]},
      {eyebrow:"Direzione prodotto",title:"Una base professionale, locale-first",body:"Tarjuman è costruito come superficie prodotto seria su desktop, mobile, web e API.",cards:[{title:"Desktop",body:"Uno spazio focalizzato per riunioni live e revisione."},{title:"Mobile",body:"Cattura e rivedi riunioni ovunque."},{title:"Web",body:"Informazioni prodotto, documentazione e aggiornamenti pubblici."},{title:"API",body:"Un percorso documentato per integrazioni quando gli endpoint verificati sono disponibili."}]}
    ]},
    "zh-CN":{eyebrow:"关于",title:"让多语言会议更清晰",body:"Tarjuman 是一款会议智能产品，专注于真实跨语言对话的转写、翻译与清晰笔记。",sections:[
      {eyebrow:"使命",title:"理解不应只依赖一种语言",body:"Tarjuman 帮助人们捕获所说内容，用自己的语言理解，并带着可执行结果离会。",cards:[{title:"清晰",body:"让口头信息易于跟进和回顾。"},{title:"包容",body:"支持同一场会议中的多语言参与者。"},{title:"可控",body:"让数据处理与 AI 选择清晰可见。"},{title:"务实",body:"专注真实会议流程，而非仅演示。"}]},
      {eyebrow:"产品方向",title:"专业的本地优先基础",body:"Tarjuman 正在桌面、移动、Web 与 API 上构建严肃的产品体验。",cards:[{title:"桌面端",body:"专注的实时会议与回顾工作区。"},{title:"移动端",body:"随时采集和回顾会议。"},{title:"Web",body:"产品信息、文档与公开更新。"},{title:"API",body:"在已验证端点可用时提供有文档的集成路径。"}]}
    ]}
  }),
  faq: mk({
    en:{eyebrow:"FAQ",title:"Questions about Tarjuman",body:"Clear answers about the product, languages, privacy, and availability.",sections:[
      {eyebrow:"Product",title:"General questions",body:"",cards:[
        {title:"What is Tarjuman?",body:"Tarjuman is a multilingual meeting assistant for live transcription, translation, and AI notes."},
        {title:"Is Tarjuman free?",body:"Tarjuman is planned to be free to use at launch. Availability details will be published when verified."},
        {title:"Which platforms are supported?",body:"Desktop and mobile applications are in active development. Downloads will be published after packaging and verification."},
        {title:"Can I use Tarjuman for meetings and interviews?",body:"Yes. Tarjuman is designed for meetings, interviews, and multilingual conversations where clear records matter."}
      ]},
      {eyebrow:"Languages & privacy",title:"Languages and data handling",body:"",cards:[
        {title:"Which interface languages are supported?",body:"English, French, Arabic, Italian, and Simplified Chinese. The architecture is extensible to more languages."},
        {title:"Is interface language the same as translation language?",body:"No. Interface language is independent from speech recognition and translation target languages."},
        {title:"Does Tarjuman send data to the cloud?",body:"It depends on configuration. Tarjuman is local-first and supports configurable local or cloud AI providers. Data handling is shown in settings."},
        {title:"Does Tarjuman support Arabic RTL?",body:"Yes. The product interface includes right-to-left layout support for Arabic."}
      ]}
    ]},
    fr:{eyebrow:"FAQ",title:"Questions sur Tarjuman",body:"Réponses claires sur le produit, les langues, la confidentialité et la disponibilité.",sections:[
      {eyebrow:"Produit",title:"Questions générales",body:"",cards:[
        {title:"Qu’est-ce que Tarjuman ?",body:"Tarjuman est un assistant de réunion multilingue pour la transcription, la traduction et les notes IA en direct."},
        {title:"Tarjuman est-il gratuit ?",body:"Tarjuman prévoit d’être gratuit au lancement. Les détails seront publiés après vérification."},
        {title:"Quelles plateformes sont prises en charge ?",body:"Les applications desktop et mobile sont en développement actif. Les téléchargements seront publiés après validation."},
        {title:"Puis-je l’utiliser pour réunions et entretiens ?",body:"Oui. Tarjuman est conçu pour les réunions, entretiens et conversations multilingues où des traces claires comptent."}
      ]},
      {eyebrow:"Langues et confidentialité",title:"Langues et traitement des données",body:"",cards:[
        {title:"Quelles langues d’interface sont prises en charge ?",body:"Anglais, français, arabe, italien et chinois simplifié. L’architecture est extensible."},
        {title:"La langue d’interface est-elle la même que la langue de traduction ?",body:"Non. La langue d’interface est indépendante des langues de reconnaissance et de traduction."},
        {title:"Tarjuman envoie-t-il des données au cloud ?",body:"Cela dépend de la configuration. Tarjuman est local d’abord et prend en charge des fournisseurs IA locaux ou cloud configurables."},
        {title:"Tarjuman prend-il en charge l’arabe RTL ?",body:"Oui. L’interface produit inclut la prise en charge du sens droite-à-gauche pour l’arabe."}
      ]}
    ]},
    ar:{eyebrow:"الأسئلة الشائعة",title:"أسئلة حول Tarjuman",body:"إجابات واضحة حول المنتج واللغات والخصوصية والتوفر.",sections:[
      {eyebrow:"المنتج",title:"أسئلة عامة",body:"",cards:[
        {title:"ما هو Tarjuman؟",body:"Tarjuman مساعد اجتماعات متعدد اللغات للنسخ والترجمة وملاحظات الذكاء الاصطناعي المباشرة."},
        {title:"هل Tarjuman مجاني؟",body:"من المخطط أن يكون Tarjuman مجانيًا عند الإطلاق. ستُنشر التفاصيل بعد التحقق."},
        {title:"ما المنصات المدعومة؟",body:"تطبيقات سطح المكتب والجوال قيد التطوير النشط. ستُنشر التنزيلات بعد التحقق."},
        {title:"هل يمكن استخدامه للاجتماعات والمقابلات؟",body:"نعم. صُمم Tarjuman للاجتماعات والمقابلات والمحادثات متعددة اللغات حيث تهم السجلات الواضحة."}
      ]},
      {eyebrow:"اللغات والخصوصية",title:"اللغات ومعالجة البيانات",body:"",cards:[
        {title:"ما لغات الواجهة المدعومة؟",body:"الإنجليزية والفرنسية والعربية والإيطالية والصينية المبسطة. البنية قابلة للتوسع."},
        {title:"هل لغة الواجهة هي نفسها لغة الترجمة؟",body:"لا. لغة الواجهة مستقلة عن لغات التعرف على الكلام والترجمة."},
        {title:"هل يرسل Tarjuman البيانات إلى السحابة؟",body:"يعتمد ذلك على الإعداد. Tarjuman محلي أولًا ويدعم مزودي ذكاء اصطناعي محليين أو سحابيّين قابلين للضبط."},
        {title:"هل يدعم Tarjuman العربية من اليمين إلى اليسار؟",body:"نعم. تتضمن واجهة المنتج دعم اتجاه من اليمين إلى اليسار للعربية."}
      ]}
    ]},
    it:{eyebrow:"FAQ",title:"Domande su Tarjuman",body:"Risposte chiare su prodotto, lingue, privacy e disponibilità.",sections:[
      {eyebrow:"Prodotto",title:"Domande generali",body:"",cards:[
        {title:"Cos’è Tarjuman?",body:"Tarjuman è un assistente riunioni multilingue per trascrizione live, traduzione e note IA."},
        {title:"Tarjuman è gratuito?",body:"È previsto che Tarjuman sia gratuito al lancio. I dettagli saranno pubblicati dopo verifica."},
        {title:"Quali piattaforme sono supportate?",body:"Le app desktop e mobile sono in sviluppo attivo. I download saranno pubblicati dopo verifica."},
        {title:"Posso usarlo per riunioni e interviste?",body:"Sì. Tarjuman è progettato per riunioni, interviste e conversazioni multilingue dove contano record chiari."}
      ]},
      {eyebrow:"Lingue e privacy",title:"Lingue e trattamento dati",body:"",cards:[
        {title:"Quali lingue di interfaccia sono supportate?",body:"Inglese, francese, arabo, italiano e cinese semplificato. L’architettura è estendibile."},
        {title:"La lingua interfaccia è la stessa della traduzione?",body:"No. La lingua interfaccia è indipendente da riconoscimento vocale e lingua di traduzione."},
        {title:"Tarjuman invia dati al cloud?",body:"Dipende dalla configurazione. Tarjuman è locale-first e supporta provider AI locali o cloud configurabili."},
        {title:"Tarjuman supporta l’arabo RTL?",body:"Sì. L’interfaccia prodotto include supporto destra-sinistra per l’arabo."}
      ]}
    ]},
    "zh-CN":{eyebrow:"常见问题",title:"关于 Tarjuman 的问题",body:"关于产品、语言、隐私与可用性的清晰解答。",sections:[
      {eyebrow:"产品",title:"一般问题",body:"",cards:[
        {title:"Tarjuman 是什么？",body:"Tarjuman 是一款用于实时转写、翻译和 AI 笔记的多语言会议助手。"},
        {title:"Tarjuman 免费吗？",body:"Tarjuman 计划在上线时免费使用。详情将在验证后发布。"},
        {title:"支持哪些平台？",body:"桌面与移动应用正在积极开发中。下载将在打包验证后发布。"},
        {title:"可以用于会议和访谈吗？",body:"可以。Tarjuman 面向需要清晰记录的会议、访谈和多语言对话。"}
      ]},
      {eyebrow:"语言与隐私",title:"语言与数据处理",body:"",cards:[
        {title:"支持哪些界面语言？",body:"英语、法语、阿拉伯语、意大利语和简体中文。架构可扩展到更多语言。"},
        {title:"界面语言和翻译语言相同吗？",body:"不同。界面语言独立于语音识别和翻译目标语言。"},
        {title:"Tarjuman 会把数据发送到云端吗？",body:"取决于配置。Tarjuman 本地优先，并支持可配置的本地或云端 AI 提供方。"},
        {title:"Tarjuman 支持阿拉伯语 RTL 吗？",body:"支持。产品界面包含阿拉伯语从右到左布局支持。"}
      ]}
    ]}

  }),
  contact: mk({
    en:{eyebrow:"Contact",title:"Get in touch",body:"Questions about the product, launch, or integrations? Reach out and we’ll point you to the right information.",sections:[
      {eyebrow:"Contact",title:"How to reach us",body:"Use the project channels for product questions and release updates.",cards:[
        {title:"Product questions",body:"Use the documentation and FAQ for common questions about features, languages, and availability."},
        {title:"Release updates",body:"Follow the changelog and roadmap pages for verified product milestones."},
        {title:"Technical inquiries",body:"For integration questions, review the API and SDK documentation pages."},
        {title:"Availability",body:"Downloads and public releases are marked Coming Soon until verified."}
      ],note:"This page does not publish personal support guarantees or response-time promises."}
    ]},
    fr:{eyebrow:"Contact",title:"Nous contacter",body:"Des questions sur le produit, le lancement ou les intégrations ? Contactez-nous pour obtenir les bonnes informations.",sections:[
      {eyebrow:"Contact",title:"Comment nous joindre",body:"Utilisez les canaux du projet pour les questions produit et les mises à jour.",cards:[
        {title:"Questions produit",body:"Consultez la documentation et la FAQ pour les questions courantes sur les fonctionnalités, langues et disponibilité."},
        {title:"Mises à jour",body:"Suivez le changelog et la feuille de route pour les jalons vérifiés."},
        {title:"Questions techniques",body:"Pour les intégrations, consultez les pages API et SDK."},
        {title:"Disponibilité",body:"Les téléchargements et versions publiques sont indiqués « Bientôt disponible » jusqu’à vérification."}
      ],note:"Cette page ne publie pas de garanties de support personnel ni de promesses de délai de réponse."}
    ]},
    ar:{eyebrow:"تواصل",title:"تواصل معنا",body:"أسئلة حول المنتج أو الإطلاق أو التكاملات؟ تواصل معنا وسنوجهك إلى المعلومات المناسبة.",sections:[
      {eyebrow:"التواصل",title:"كيف تصل إلينا",body:"استخدم قنوات المشروع لأسئلة المنتج وتحديثات الإصدار.",cards:[
        {title:"أسئلة المنتج",body:"استخدم التوثيق والأسئلة الشائعة للأسئلة الشائعة حول الميزات واللغات والتوفر."},
        {title:"تحديثات الإصدار",body:"تابع صفحات سجل التغييرات وخارطة الطريق للاطلاع على مراحل المنتج المُتحقق منها."},
        {title:"استفسارات تقنية",body:"لأسئلة التكامل، راجع صفحات توثيق API وSDK."},
        {title:"التوفر",body:"تُعرض التنزيلات والإصدارات العامة كـ «قريبًا» حتى يتم التحقق منها."}
      ],note:"لا تنشر هذه الصفحة ضمانات دعم شخصي أو وعودًا بوقت الاستجابة."}
    ]},
    it:{eyebrow:"Contatto",title:"Contattaci",body:"Domande su prodotto, lancio o integrazioni? Scrivici e ti indirizzeremo alle informazioni giuste.",sections:[
      {eyebrow:"Contatto",title:"Come raggiungerci",body:"Usa i canali del progetto per domande prodotto e aggiornamenti di rilascio.",cards:[
        {title:"Domande sul prodotto",body:"Usa documentazione e FAQ per domande comuni su funzionalità, lingue e disponibilità."},
        {title:"Aggiornamenti",body:"Segui changelog e roadmap per milestone verificate."},
        {title:"Richieste tecniche",body:"Per integrazioni, consulta le pagine API e SDK."},
        {title:"Disponibilità",body:"Download e release pubbliche sono indicati come «Prossimamente» fino a verifica."}
      ],note:"Questa pagina non pubblica garanzie di supporto personale o promesse sui tempi di risposta."}
    ]},
    "zh-CN":{eyebrow:"联系",title:"联系我们",body:"关于产品、发布或集成有问题？联系我们，我们会为你指引合适的信息。",sections:[
      {eyebrow:"联系",title:"如何联系我们",body:"使用项目渠道获取产品问题与发布更新。",cards:[
        {title:"产品问题",body:"查看文档与 FAQ，了解功能、语言和可用性的常见问题。"},
        {title:"发布更新",body:"关注更新日志与路线图，了解已验证的产品里程碑。"},
        {title:"技术咨询",body:"关于集成问题，请查看 API 与 SDK 文档页面。"},
        {title:"可用性",body:"下载与公开发布在验证完成前标记为“即将推出”。"}
      ],note:"本页面不发布个人支持保证或响应时间承诺。"}
    ]}
  }),
  terms: mk({
    en:{eyebrow:"Terms",title:"Terms of use",body:"Basic terms for using the Tarjuman website and pre-release product information.",sections:[
      {eyebrow:"Use",title:"Using this website",body:"This website provides product information, documentation, and availability updates for Tarjuman.",bullets:["Content is provided for informational purposes and may change as the product evolves.","Features marked Coming Soon, Planned, or In progress are not guarantees of availability.","You must not misuse the website or attempt unauthorized access to related systems."]},
      {eyebrow:"Product",title:"Pre-release information",body:"Tarjuman is under active development.",bullets:["Screenshots and demos may be illustrative where labeled.","Downloads are unavailable until verified packaging and release steps are complete.","Translation, transcription, and AI outputs depend on configuration, providers, and input quality."]}
    ]},
    fr:{eyebrow:"Conditions",title:"Conditions d’utilisation",body:"Conditions de base pour l’utilisation du site Tarjuman et des informations produit en préversion.",sections:[
      {eyebrow:"Utilisation",title:"Utilisation de ce site",body:"Ce site fournit des informations produit, de la documentation et des mises à jour de disponibilité.",bullets:["Le contenu est informatif et peut évoluer avec le produit.","Les fonctionnalités « Bientôt disponible », « Prévu » ou « En cours » ne sont pas des garanties.","Vous ne devez pas abuser du site ni tenter un accès non autorisé aux systèmes liés."]},
      {eyebrow:"Produit",title:"Informations de préversion",body:"Tarjuman est en développement actif.",bullets:["Les captures et démos peuvent être illustratives lorsqu’elles sont indiquées.","Les téléchargements sont indisponibles jusqu’à validation du packaging et de la publication.","Les résultats de traduction, transcription et IA dépendent de la configuration, des fournisseurs et de la qualité d’entrée."]}
    ]},
    ar:{eyebrow:"الشروط",title:"شروط الاستخدام",body:"الشروط الأساسية لاستخدام موقع Tarjuman ومعلومات المنتج قبل الإطلاق.",sections:[
      {eyebrow:"الاستخدام",title:"استخدام هذا الموقع",body:"يوفر هذا الموقع معلومات المنتج والتوثيق وتحديثات التوفر.",bullets:["المحتوى لأغراض معلوماتية وقد يتغير مع تطور المنتج.","الميزات المعلّمة قريبًا أو مخطط أو قيد التنفيذ ليست ضمانًا للتوفر.","يجب عدم إساءة استخدام الموقع أو محاولة الوصول غير المصرح به إلى الأنظمة المرتبطة."]},
      {eyebrow:"المنتج",title:"معلومات ما قبل الإصدار",body:"Tarjuman قيد التطوير النشط.",bullets:["قد تكون لقطات الشاشة والعروض توضيحية عند الإشارة إلى ذلك.","التنزيلات غير متاحة حتى اكتمال التحقق من الحزم والإصدار.","تعتمد مخرجات الترجمة والنسخ والذكاء الاصطناعي على الإعداد والمزودين وجودة الإدخال."]}
    ]},
    it:{eyebrow:"Termini",title:"Termini d’uso",body:"Termini di base per l’uso del sito Tarjuman e delle informazioni prodotto pre-release.",sections:[
      {eyebrow:"Uso",title:"Uso di questo sito",body:"Questo sito fornisce informazioni prodotto, documentazione e aggiornamenti sulla disponibilità.",bullets:["I contenuti sono informativi e possono cambiare con l’evoluzione del prodotto.","Le funzionalità «Prossimamente», «Pianificato» o «In corso» non sono garanzie di disponibilità.","Non devi abusare del sito né tentare accessi non autorizzati ai sistemi correlati."]},
      {eyebrow:"Prodotto",title:"Informazioni pre-release",body:"Tarjuman è in sviluppo attivo.",bullets:["Screenshot e demo possono essere illustrativi quando indicato.","I download non sono disponibili finché packaging e rilascio non sono verificati.","Risultati di traduzione, trascrizione e IA dipendono da configurazione, provider e qualità input."]}
    ]},
    "zh-CN":{eyebrow:"条款",title:"使用条款",body:"使用 Tarjuman 网站及预发布产品信息的基本条款。",sections:[
      {eyebrow:"使用",title:"使用本网站",body:"本网站提供 Tarjuman 的产品信息、文档与可用性更新。",bullets:["内容仅供参考，可能随产品演进而变化。","标记为“即将推出”“计划中”或“进行中”的功能不构成可用性保证。","不得滥用本网站或尝试未经授权访问相关系统。"]},
      {eyebrow:"产品",title:"预发布信息",body:"Tarjuman 正在积极开发中。",bullets:["截图和演示在标注时可能为示意内容。","在打包与发布验证完成前不提供下载。","翻译、转写和 AI 输出取决于配置、提供方与输入质量。"]}
    ]}
  }),
  security: mk({
    en:{eyebrow:"Security",title:"Security built on clear controls",body:"Tarjuman is designed with practical controls for data handling, access, and provider configuration.",sections:[
      {eyebrow:"Controls",title:"Practical security principles",body:"Security is approached through explicit product behavior and operational controls.",cards:[
        {title:"Local-first orientation",body:"The product is designed to keep workflows local-first where possible, with explicit provider choices."},
        {title:"Configurable providers",body:"Cloud AI usage depends on configuration. Users should understand which provider is active."},
        {title:"Access controls",body:"API features include authentication and key-based access controls in verified backend milestones."},
        {title:"Transparent limits",body:"Pre-release and unavailable capabilities are labeled clearly instead of implied."}
      ]},
      {eyebrow:"Responsible use",title:"What to verify in your environment",body:"Security depends on deployment and configuration choices.",bullets:["Review provider settings before processing sensitive meetings.","Use verified releases and official download channels when available.","Do not treat illustrative demos as proof of compliance or certification.","For production API exposure, use verified infrastructure and access controls."]}
    ]},
    fr:{eyebrow:"Sécurité",title:"Une sécurité fondée sur des contrôles clairs",body:"Tarjuman est conçu avec des contrôles pratiques pour les données, l’accès et la configuration des fournisseurs.",sections:[
      {eyebrow:"Contrôles",title:"Principes pratiques de sécurité",body:"La sécurité repose sur un comportement produit explicite et des contrôles opérationnels.",cards:[
        {title:"Orientation local d’abord",body:"Le produit privilégie les flux locaux lorsque possible, avec des choix de fournisseurs explicites."},
        {title:"Fournisseurs configurables",body:"L’usage d’IA cloud dépend de la configuration. Le fournisseur actif doit être compris."},
        {title:"Contrôles d’accès",body:"Les fonctions API incluent authentification et clés d’accès dans les jalons backend vérifiés."},
        {title:"Limites transparentes",body:"Les capacités préversion ou indisponibles sont clairement indiquées."}
      ]},
      {eyebrow:"Usage responsable",title:"À vérifier dans votre environnement",body:"La sécurité dépend du déploiement et de la configuration.",bullets:["Vérifiez les paramètres fournisseur avant des réunions sensibles.","Utilisez des versions vérifiées et des canaux officiels lorsqu’ils sont disponibles.","Ne prenez pas les démos illustratives comme preuve de conformité ou certification.","Pour une exposition API en production, utilisez une infrastructure et des contrôles d’accès vérifiés."]}
    ]},
    ar:{eyebrow:"الأمان",title:"أمان مبني على ضوابط واضحة",body:"صُمم Tarjuman بضوابط عملية لمعالجة البيانات والوصول وإعداد المزودين.",sections:[
      {eyebrow:"الضوابط",title:"مبادئ أمان عملية",body:"يُقارب الأمان عبر سلوك منتج واضح وضوابط تشغيلية.",cards:[
        {title:"توجه محلي أولًا",body:"صُمم المنتج لإبقاء سير العمل محليًا حيث أمكن، مع خيارات مزود واضحة."},
        {title:"مزودون قابلون للضبط",body:"يعتمد استخدام الذكاء الاصطناعي السحابي على الإعداد. يجب فهم المزود النشط."},
        {title:"ضوابط الوصول",body:"تتضمن ميزات API المصادقة والوصول بالمفاتيح في مراحل backend المُتحقق منها."},
        {title:"حدود شفافة",body:"تُوضح القدرات قبل الإصدار أو غير المتاحة بوضوح."}
      ]},
      {eyebrow:"استخدام مسؤول",title:"ما الذي يجب التحقق منه في بيئتك",body:"يعتمد الأمان على النشر والإعداد.",bullets:["راجع إعدادات المزود قبل معالجة اجتماعات حساسة.","استخدم الإصدارات المُتحقق منها والقنوات الرسمية عند توفرها.","لا تعتبر العروض التوضيحية دليل امتثال أو شهادة.","لتعريض API للإنتاج، استخدم بنية تحتية وضوابط وصول مُتحقق منها."]}
    ]},
    it:{eyebrow:"Sicurezza",title:"Sicurezza basata su controlli chiari",body:"Tarjuman è progettato con controlli pratici per gestione dati, accesso e configurazione provider.",sections:[
      {eyebrow:"Controlli",title:"Principi pratici di sicurezza",body:"La sicurezza è affrontata tramite comportamento prodotto esplicito e controlli operativi.",cards:[
        {title:"Orientamento locale-first",body:"Il prodotto è progettato per mantenere i flussi locali quando possibile, con scelte provider esplicite."},
        {title:"Provider configurabili",body:"L’uso di AI cloud dipende dalla configurazione. L’utente deve sapere quale provider è attivo."},
        {title:"Controlli accesso",body:"Le funzionalità API includono autenticazione e accesso con chiavi nei milestone backend verificati."},
        {title:"Limiti trasparenti",body:"Le capacità pre-release o non disponibili sono etichettate chiaramente."}
      ]},
      {eyebrow:"Uso responsabile",title:"Cosa verificare nel tuo ambiente",body:"La sicurezza dipende da deployment e configurazione.",bullets:["Controlla le impostazioni provider prima di riunioni sensibili.","Usa release verificate e canali ufficiali quando disponibili.","Non trattare le demo illustrative come prova di conformità o certificazione.","Per esposizione API in produzione, usa infrastruttura e controlli accesso verificati."]}
    ]},
    "zh-CN":{eyebrow:"安全",title:"建立在清晰控制之上的安全",body:"Tarjuman 通过实用控制来设计数据处理、访问与提供方配置。",sections:[
      {eyebrow:"控制",title:"实用安全原则",body:"通过明确的产品行为与运营控制来处理安全问题。",cards:[
        {title:"本地优先导向",body:"产品尽可能保持本地优先流程，并提供明确的提供方选择。"},
        {title:"可配置提供方",body:"云端 AI 使用取决于配置。用户应了解当前启用的提供方。"},
        {title:"访问控制",body:"API 功能在已验证后端里程碑中包含认证与密钥访问控制。"},
        {title:"透明限制",body:"预发布或不可用能力会被清晰标注，而非暗示可用。"}
      ]},
      {eyebrow:"负责任使用",title:"在你的环境中需要验证的事项",body:"安全取决于部署与配置选择。",bullets:["处理敏感会议前检查提供方设置。","在可用时使用已验证版本和官方下载渠道。","不要将示意演示视为合规或认证证明。","生产环境暴露 API 时，请使用已验证基础设施与访问控制。"]}
    ]}

  }),
  developers: mk({
    en:{eyebrow:"Developers",title:"Build with Tarjuman APIs",body:"A documented path for integrations as verified endpoints and SDKs become available.",sections:[
      {eyebrow:"Integration",title:"Designed for product integrations",body:"Tarjuman’s backend milestones include authenticated APIs for meetings, transcription jobs, translations, and summaries.",cards:[{title:"REST API",body:"Versioned endpoints for core meeting workflows."},{title:"Authentication",body:"JWT access and API key based access for verified endpoints."},{title:"Async jobs",body:"Job-based processing for transcription and AI tasks."},{title:"Docs-first",body:"OpenAPI/Swagger docs are part of the backend workflow."}]},
      {eyebrow:"Status",title:"Available when verified",body:"Public API/SDK availability depends on verified releases and deployment configuration.",bullets:["Do not use unverified endpoints in production.","Review docs pages for current API and SDK status.","Interface localization does not change API contracts."],note:"SDK downloads/packages are marked Coming Soon until verified."}
    ]},
    fr:{eyebrow:"Développeurs",title:"Construisez avec les API Tarjuman",body:"Un chemin documenté pour les intégrations à mesure que les endpoints et SDK vérifiés deviennent disponibles.",sections:[
      {eyebrow:"Intégration",title:"Conçu pour les intégrations produit",body:"Les jalons backend de Tarjuman incluent des API authentifiées pour réunions, transcriptions, traductions et résumés.",cards:[{title:"API REST",body:"Endpoints versionnés pour les workflows de réunion."},{title:"Authentification",body:"Accès JWT et clés API pour les endpoints vérifiés."},{title:"Jobs asynchrones",body:"Traitement par jobs pour transcription et tâches IA."},{title:"Docs d’abord",body:"La doc OpenAPI/Swagger fait partie du workflow backend."}]},
      {eyebrow:"Statut",title:"Disponible après vérification",body:"La disponibilité publique API/SDK dépend des versions vérifiées et de la configuration de déploiement.",bullets:["N’utilisez pas d’endpoints non vérifiés en production.","Consultez les pages docs pour l’état actuel API/SDK.","La localisation de l’interface ne change pas les contrats API."],note:"Les téléchargements/packages SDK sont marqués Bientôt disponible jusqu’à vérification."}
    ]},
    ar:{eyebrow:"المطورون",title:"ابنِ باستخدام واجهات Tarjuman",body:"مسار موثق للتكاملات مع توفر نقاط النهاية وSDK المُتحقق منها.",sections:[
      {eyebrow:"التكامل",title:"مصمم لتكاملات المنتج",body:"تتضمن مراحل backend في Tarjuman واجهات API مصادق عليها للاجتماعات والنسخ والترجمات والملخصات.",cards:[{title:"REST API",body:"نقاط نهاية مُصدّرة لإصدارات لسير عمل الاجتماعات."},{title:"المصادقة",body:"وصول JWT ومفاتيح API لنقاط النهاية المُتحقق منها."},{title:"مهام غير متزامنة",body:"معالجة قائمة على المهام للنسخ ومهام الذكاء الاصطناعي."},{title:"التوثيق أولًا",body:"توثيق OpenAPI/Swagger جزء من سير عمل backend."}]},
      {eyebrow:"الحالة",title:"متاح عند التحقق",body:"يعتمد توفر API/SDK العام على الإصدارات المُتحقق منها وإعداد النشر.",bullets:["لا تستخدم نقاط نهاية غير مُتحقق منها في الإنتاج.","راجع صفحات التوثيق لمعرفة حالة API/SDK الحالية.","توطين الواجهة لا يغير عقود API."],note:"تنزيلات/حزم SDK مُعلّمة قريبًا حتى التحقق."}
    ]},
    it:{eyebrow:"Sviluppatori",title:"Costruisci con le API Tarjuman",body:"Un percorso documentato per integrazioni quando endpoint e SDK verificati saranno disponibili.",sections:[
      {eyebrow:"Integrazione",title:"Progettato per integrazioni prodotto",body:"Le milestone backend di Tarjuman includono API autenticate per riunioni, trascrizioni, traduzioni e riepiloghi.",cards:[{title:"REST API",body:"Endpoint versionati per i flussi riunione principali."},{title:"Autenticazione",body:"Accesso JWT e API key per endpoint verificati."},{title:"Job asincroni",body:"Elaborazione a job per trascrizione e attività IA."},{title:"Docs-first",body:"La documentazione OpenAPI/Swagger fa parte del workflow backend."}]},
      {eyebrow:"Stato",title:"Disponibile dopo verifica",body:"La disponibilità pubblica di API/SDK dipende da release verificate e configurazione deploy.",bullets:["Non usare endpoint non verificati in produzione.","Consulta le pagine docs per lo stato attuale di API/SDK.","La localizzazione interfaccia non cambia i contratti API."],note:"Download/package SDK sono segnati Prossimamente fino a verifica."}
    ]},
    "zh-CN":{eyebrow:"开发者",title:"使用 Tarjuman API 构建",body:"在已验证端点和 SDK 可用时，为集成提供有文档的路径。",sections:[
      {eyebrow:"集成",title:"为产品集成而设计",body:"Tarjuman 后端里程碑包括用于会议、转写任务、翻译和摘要的认证 API。",cards:[{title:"REST API",body:"面向核心会议流程的版本化端点。"},{"title":"认证",body:"已验证端点支持 JWT 与 API Key 访问。"},{"title":"异步任务",body:"用于转写和 AI 任务的作业式处理。"},{"title":"文档优先",body:"OpenAPI/Swagger 文档是后端流程的一部分。"}]},
      {eyebrow:"状态",title:"验证后可用",body:"公开 API/SDK 可用性取决于已验证发布与部署配置。",bullets:["不要在生产中使用未验证端点。","查看文档页面了解当前 API/SDK 状态。","界面本地化不改变 API 契约。"],note:"SDK 下载/包在验证前标记为即将推出。"}
    ]}
  }),
  api: mk({
    en:{eyebrow:"API",title:"Tarjuman API",body:"A clear API surface for meeting workflows, designed to be documented and verified before public production use.",sections:[
      {eyebrow:"Capabilities",title:"Core API areas",body:"The backend architecture covers the main meeting workflow.",cards:[{title:"Auth",body:"Register, login, and authenticated access."},{title:"Meetings",body:"Create and manage meeting records."},{title:"Transcription",body:"Submit and track transcription jobs."},{title:"Translation & notes",body:"Request translation and summary outputs."}]},
      {eyebrow:"Availability",title:"Public status",body:"Public production API availability is not announced here.",bullets:["Use only verified environments and endpoints.","See /docs and /developers for current documentation status.","No public API keys are published on this website."],note:"Coming soon: public SDK/package distribution after verification."}
    ]},
    fr:{eyebrow:"API",title:"API Tarjuman",body:"Une surface API claire pour les workflows de réunion, documentée et vérifiée avant usage production public.",sections:[
      {eyebrow:"Capacités",title:"Domaines API principaux",body:"L’architecture backend couvre le workflow de réunion principal.",cards:[{title:"Auth",body:"Inscription, connexion et accès authentifié."},{title:"Réunions",body:"Créer et gérer les enregistrements de réunion."},{title:"Transcription",body:"Soumettre et suivre les jobs de transcription."},{title:"Traduction & notes",body:"Demander traductions et résumés."}]},
      {eyebrow:"Disponibilité",title:"Statut public",body:"La disponibilité API production publique n’est pas annoncée ici.",bullets:["Utilisez uniquement des environnements et endpoints vérifiés.","Voir /docs et /developers pour l’état de la documentation.","Aucune clé API publique n’est publiée sur ce site."],note:"Bientôt disponible : distribution SDK/package publique après vérification."}
    ]},
    ar:{eyebrow:"API",title:"واجهة Tarjuman API",body:"سطح API واضح لسير عمل الاجتماعات، مصمم ليكون موثقًا ومُتحققًا قبل الاستخدام الإنتاجي العام.",sections:[
      {eyebrow:"القدرات",title:"مجالات API الأساسية",body:"تغطي بنية backend سير عمل الاجتماعات الرئيسي.",cards:[{title:"المصادقة",body:"التسجيل وتسجيل الدخول والوصول المصدق."},{title:"الاجتماعات",body:"إنشاء سجلات الاجتماعات وإدارتها."},{title:"النسخ",body:"إرسال مهام النسخ وتتبعها."},{title:"الترجمة والملاحظات",body:"طلب مخرجات الترجمة والملخص."}]},
      {eyebrow:"التوفر",title:"الحالة العامة",body:"لا يتم الإعلان هنا عن توفر API إنتاجية عامة.",bullets:["استخدم البيئات ونقاط النهاية المُتحقق منها فقط.","راجع /docs و/developers لحالة التوثيق الحالية.","لا يتم نشر مفاتيح API عامة على هذا الموقع."],note:"قريبًا: توزيع SDK/الحزم بشكل عام بعد التحقق."}
    ]},
    it:{eyebrow:"API",title:"API Tarjuman",body:"Una superficie API chiara per i flussi riunione, documentata e verificata prima dell’uso produzione pubblico.",sections:[
      {eyebrow:"Capacità",title:"Aree API principali",body:"L’architettura backend copre il flusso riunione principale.",cards:[{title:"Auth",body:"Registrazione, login e accesso autenticato."},{title:"Riunioni",body:"Crea e gestisci record riunione."},{title:"Trascrizione",body:"Invia e traccia job di trascrizione."},{title:"Traduzione e note",body:"Richiedi traduzione e riepiloghi."}]},
      {eyebrow:"Disponibilità",title:"Stato pubblico",body:"La disponibilità API produzione pubblica non è annunciata qui.",bullets:["Usa solo ambienti ed endpoint verificati.","Vedi /docs e /developers per lo stato documentazione.","Nessuna chiave API pubblica è pubblicata su questo sito."],note:"Prossimamente: distribuzione pubblica SDK/package dopo verifica."}
    ]},
    "zh-CN":{eyebrow:"API",title:"Tarjuman API",body:"面向会议流程的清晰 API 接口，设计为在公开生产使用前完成文档化与验证。",sections:[
      {eyebrow:"能力",title:"核心 API 领域",body:"后端架构覆盖主要会议工作流。",cards:[{title:"认证",body:"注册、登录与认证访问。"},{title:"会议",body:"创建和管理会议记录。"},{title:"转写",body:"提交并跟踪转写任务。"},{title:"翻译与笔记",body:"请求翻译与摘要输出。"}]},
      {eyebrow:"可用性",title:"公开状态",body:"此处不宣布公开生产 API 可用性。",bullets:["仅使用已验证环境与端点。","查看 /docs 和 /developers 了解当前文档状态。","本网站不发布公共 API 密钥。"],note:"即将推出：验证后公开 SDK/包分发。"}
    ]}
  }),
  sdk: mk({
    en:{eyebrow:"SDK",title:"SDKs for Tarjuman integrations",body:"SDKs are planned to simplify integration with verified Tarjuman APIs.",sections:[
      {eyebrow:"Planned SDKs",title:"Developer-friendly clients",body:"Official SDKs will follow stable, verified API contracts.",cards:[{title:"TypeScript/JavaScript",body:"Planned for web and Node integrations."},{title:"Python",body:"Planned for backend and workflow automation."},{title:"Consistent errors",body:"Typed responses and predictable error handling."},{title:"Examples",body:"Task-focused examples once endpoints are public and verified."}]},
      {eyebrow:"Status",title:"Coming soon",body:"No SDK package is published yet.",bullets:["Use API docs for current integration planning.","Do not assume package names or versions before release.","This page will be updated when verified SDKs are available."]}
    ]},
    fr:{eyebrow:"SDK",title:"SDK pour les intégrations Tarjuman",body:"Des SDK sont prévus pour simplifier l’intégration avec les API Tarjuman vérifiées.",sections:[
      {eyebrow:"SDK prévus",title:"Clients adaptés aux développeurs",body:"Les SDK officiels suivront des contrats API stables et vérifiés.",cards:[{title:"TypeScript/JavaScript",body:"Prévu pour intégrations web et Node."},{title:"Python",body:"Prévu pour backend et automatisation."},{title:"Erreurs cohérentes",body:"Réponses typées et gestion d’erreurs prévisible."},{title:"Exemples",body:"Exemples orientés tâches une fois les endpoints publics et vérifiés."}]},
      {eyebrow:"Statut",title:"Bientôt disponible",body:"Aucun package SDK n’est publié pour l’instant.",bullets:["Utilisez la doc API pour la planification actuelle.","N’assumez pas de noms de packages ou versions avant publication.","Cette page sera mise à jour lorsque des SDK vérifiés seront disponibles."]}
    ]},
    ar:{eyebrow:"SDK",title:"SDK لتكاملات Tarjuman",body:"من المخطط توفير SDKs لتبسيط التكامل مع واجهات Tarjuman المُتحقق منها.",sections:[
      {eyebrow:"SDKs مخططة",title:"عملاء مناسبة للمطورين",body:"ستتبع SDKs الرسمية عقود API مستقرة ومُتحقق منها.",cards:[{title:"TypeScript/JavaScript",body:"مخطط لتكاملات الويب وNode."},{title:"Python",body:"مخطط للخلفية وأتمتة سير العمل."},{title:"أخطاء متسقة",body:"استجابات مُنمطة ومعالجة أخطاء متوقعة."},{title:"أمثلة",body:"أمثلة مركزة على المهام عندما تصبح نقاط النهاية عامة ومُتحقق منها."}]},
      {eyebrow:"الحالة",title:"قريبًا",body:"لم يتم نشر أي حزمة SDK بعد.",bullets:["استخدم وثائق API للتخطيط الحالي للتكامل.","لا تفترض أسماء الحزم أو الإصدارات قبل النشر.","ستُحدّث هذه الصفحة عند توفر SDKs مُتحقق منها."]}
    ]},
    it:{eyebrow:"SDK",title:"SDK per integrazioni Tarjuman",body:"Gli SDK sono pianificati per semplificare l’integrazione con API Tarjuman verificate.",sections:[
      {eyebrow:"SDK pianificati",title:"Client developer-friendly",body:"Gli SDK ufficiali seguiranno contratti API stabili e verificati.",cards:[{title:"TypeScript/JavaScript",body:"Pianificato per integrazioni web e Node."},{title:"Python",body:"Pianificato per backend e automazione workflow."},{title:"Errori coerenti",body:"Risposte tipizzate e gestione errori prevedibile."},{title:"Esempi",body:"Esempi orientati ai task quando gli endpoint saranno pubblici e verificati."}]},
      {eyebrow:"Stato",title:"Prossimamente",body:"Nessun package SDK è ancora pubblicato.",bullets:["Usa la documentazione API per la pianificazione attuale.","Non assumere nomi package o versioni prima del rilascio.","Questa pagina sarà aggiornata quando SDK verificati saranno disponibili."]}
    ]},
    "zh-CN":{eyebrow:"SDK",title:"用于 Tarjuman 集成的 SDK",body:"SDK 计划用于简化与已验证 Tarjuman API 的集成。",sections:[
      {eyebrow:"计划中的 SDK",title:"开发者友好的客户端",body:"官方 SDK 将遵循稳定、已验证的 API 契约。",cards:[{title:"TypeScript/JavaScript",body:"计划用于 Web 与 Node 集成。"},{title:"Python",body:"计划用于后端与工作流自动化。"},{title:"一致错误处理",body:"类型化响应与可预测的错误处理。"},{title:"示例",body:"在端点公开并验证后提供面向任务的示例。"}]},
      {eyebrow:"状态",title:"即将推出",body:"尚未发布任何 SDK 包。",bullets:["使用 API 文档进行当前集成规划。","在发布前不要假设包名或版本。","当已验证 SDK 可用时将更新本页。"]}
    ]}
  }),
  "how-it-works": mk({
    en:{eyebrow:"How it works",title:"A simple workflow for multilingual meetings",body:"Tarjuman is designed around a clear sequence: capture, transcribe, translate, and summarize.",sections:[
      {eyebrow:"Workflow",title:"Four steps",body:"",cards:[
        {title:"1. Capture",body:"Record or capture meeting audio from your selected source."},
        {title:"2. Transcribe",body:"Convert speech into timestamped transcript segments."},
        {title:"3. Translate",body:"Show translated text alongside the original for context."},
        {title:"4. Summarize",body:"Generate structured notes and action items when configured."}
      ]},
      {eyebrow:"Control",title:"You choose the setup",body:"Interface language, speech language, and translation target can be configured independently. Processing can use local or cloud providers depending on availability and configuration.",bullets:["Interface language does not force transcription language.","Cloud/local behavior depends on selected provider and environment.","Review outputs before sharing."]}
    ]},
    fr:{eyebrow:"Comment ça marche",title:"Un flux simple pour les réunions multilingues",body:"Tarjuman suit une séquence claire : capter, transcrire, traduire, résumer.",sections:[
      {eyebrow:"Flux",title:"Quatre étapes",body:"",cards:[
        {title:"1. Capter",body:"Enregistrez ou captez l’audio de réunion depuis la source choisie."},
        {title:"2. Transcrire",body:"Convertissez la parole en segments horodatés."},
        {title:"3. Traduire",body:"Affichez la traduction à côté de l’original pour le contexte."},
        {title:"4. Résumer",body:"Générez des notes structurées et actions lorsque configuré."}
      ]},
      {eyebrow:"Contrôle",title:"Vous choisissez la configuration",body:"Langue d’interface, langue parlée et cible de traduction se configurent séparément. Le traitement peut utiliser des fournisseurs locaux ou cloud selon la configuration.",bullets:["La langue d’interface ne force pas la langue de transcription.","Le comportement local/cloud dépend du fournisseur et de l’environnement.","Relisez les sorties avant partage."]}
    ]},
    ar:{eyebrow:"كيف يعمل",title:"سير عمل بسيط للاجتماعات متعددة اللغات",body:"صُمم Tarjuman حول تسلسل واضح: الالتقاط، النسخ، الترجمة، والتلخيص.",sections:[
      {eyebrow:"سير العمل",title:"أربع خطوات",body:"",cards:[
        {title:"1. الالتقاط",body:"سجّل أو التقط صوت الاجتماع من المصدر المحدد."},
        {title:"2. النسخ",body:"حوّل الكلام إلى مقاطع نصية مؤرخة زمنيًا."},
        {title:"3. الترجمة",body:"اعرض النص المترجم بجانب الأصل للسياق."},
        {title:"4. التلخيص",body:"أنشئ ملاحظات منظمة وبنود عمل عند الإعداد."}
      ]},
      {eyebrow:"التحكم",title:"أنت تختار الإعداد",body:"يمكن ضبط لغة الواجهة ولغة الكلام وهدف الترجمة بشكل مستقل. يمكن أن تستخدم المعالجة مزودين محليين أو سحابيّين حسب الإعداد.",bullets:["لغة الواجهة لا تفرض لغة النسخ.","السلوك المحلي/السحابي يعتمد على المزود والبيئة.","راجع المخرجات قبل المشاركة."]}
    ]},
    it:{eyebrow:"Come funziona",title:"Un flusso semplice per riunioni multilingue",body:"Tarjuman è progettato attorno a una sequenza chiara: cattura, trascrivi, traduci, riassumi.",sections:[
      {eyebrow:"Flusso",title:"Quattro passi",body:"",cards:[
        {title:"1. Cattura",body:"Registra o cattura l’audio riunione dalla sorgente selezionata."},
        {title:"2. Trascrivi",body:"Converti il parlato in segmenti con timestamp."},
        {title:"3. Traduci",body:"Mostra il testo tradotto accanto all’originale per contesto."},
        {title:"4. Riassumi",body:"Genera note strutturate e azioni quando configurato."}
      ]},
      {eyebrow:"Controllo",title:"Scegli tu la configurazione",body:"Lingua interfaccia, lingua parlata e destinazione traduzione sono configurabili separatamente. L’elaborazione può usare provider locali o cloud in base alla configurazione.",bullets:["La lingua interfaccia non forza la lingua di trascrizione.","Il comportamento locale/cloud dipende da provider e ambiente.","Rivedi gli output prima di condividere."]}
    ]},
    "zh-CN":{eyebrow:"工作原理",title:"多语言会议的简单流程",body:"Tarjuman 围绕清晰序列设计：采集、转写、翻译、总结。",sections:[
      {eyebrow:"流程",title:"四个步骤",body:"",cards:[
        {title:"1. 采集",body:"从所选来源录制或采集会议音频。"},
        {title:"2. 转写",body:"将语音转换为带时间戳的转写片段。"},
        {title:"3. 翻译",body:"将译文与原文并排显示以保留上下文。"},
        {title:"4. 总结",body:"在配置后生成结构化笔记和行动项。"}
      ]},
      {eyebrow:"控制",title:"由你选择配置",body:"界面语言、口语语言和翻译目标可独立配置。处理可根据配置使用本地或云端提供方。",bullets:["界面语言不会强制转写语言。","本地/云端行为取决于所选提供方与环境。","分享前请审阅输出。"]}
    ]}
  }),
  "use-cases": mk({
    en:{eyebrow:"Use cases",title:"Where Tarjuman fits",body:"Practical scenarios where multilingual transcription, translation, and notes create clarity.",sections:[
      {eyebrow:"Scenarios",title:"Built for real communication",body:"",cards:[
        {title:"International business meetings",body:"Keep stakeholders aligned when teams work across languages."},
        {title:"Remote multilingual teams",body:"Make daily standups and project calls easier to follow."},
        {title:"Interviews and research",body:"Capture spoken responses and review them with context."},
        {title:"Client communication",body:"Support clearer conversations with clients and partners."},
        {title:"Education and training",body:"Help learners follow multilingual sessions and review notes."},
        {title:"Operations and support",body:"Document multilingual discussions for handoff and follow-up."}
      ],note:"Illustrative scenarios. Actual outcomes depend on setup and audio conditions."}
    ]},
    fr:{eyebrow:"Cas d’usage",title:"Où Tarjuman s’intègre",body:"Des scénarios pratiques où transcription, traduction et notes multilingues apportent de la clarté.",sections:[
      {eyebrow:"Scénarios",title:"Conçu pour la communication réelle",body:"",cards:[
        {title:"Réunions business internationales",body:"Alignez les parties prenantes quand les équipes travaillent en plusieurs langues."},
        {title:"Équipes distantes multilingues",body:"Facilitez le suivi des standups et appels projet."},
        {title:"Entretiens et recherche",body:"Capturez les réponses orales et relisez-les avec contexte."},
        {title:"Communication client",body:"Soutenez des échanges plus clairs avec clients et partenaires."},
        {title:"Éducation et formation",body:"Aidez les apprenants à suivre des sessions multilingues."},
        {title:"Opérations et support",body:"Documentez les discussions multilingues pour le suivi."}
      ],note:"Scénarios illustratifs. Les résultats dépendent de la configuration et des conditions audio."}
    ]},
    ar:{eyebrow:"حالات الاستخدام",title:"أين يناسب Tarjuman",body:"سيناريوهات عملية حيث يخلق النسخ والترجمة والملاحظات متعددة اللغات وضوحًا.",sections:[
      {eyebrow:"السيناريوهات",title:"مصمم للتواصل الحقيقي",body:"",cards:[
        {title:"اجتماعات أعمال دولية",body:"حافظ على توافق أصحاب المصلحة عندما تعمل الفرق عبر اللغات."},
        {title:"فرق بعيدة متعددة اللغات",body:"اجعل الاجتماعات اليومية ومكالمات المشاريع أسهل متابعة."},
        {title:"المقابلات والبحث",body:"التقط الإجابات المنطوقة وراجعها مع السياق."},
        {title:"تواصل العملاء",body:"ادعم محادثات أوضح مع العملاء والشركاء."},
        {title:"التعليم والتدريب",body:"ساعد المتعلمين على متابعة الجلسات متعددة اللغات ومراجعة الملاحظات."},
        {title:"العمليات والدعم",body:"وثّق النقاشات متعددة اللغات للتسليم والمتابعة."}
      ],note:"سيناريوهات توضيحية. تعتمد النتائج الفعلية على الإعداد وظروف الصوت."}
    ]},
    it:{eyebrow:"Casi d’uso",title:"Dove si adatta Tarjuman",body:"Scenari pratici in cui trascrizione, traduzione e note multilingue creano chiarezza.",sections:[
      {eyebrow:"Scenari",title:"Costruito per la comunicazione reale",body:"",cards:[
        {title:"Riunioni business internazionali",body:"Mantieni allineati gli stakeholder quando i team lavorano tra lingue."},
        {title:"Team remoti multilingue",body:"Rendi più facili da seguire standup e call di progetto."},
        {title:"Interviste e ricerca",body:"Cattura risposte parlate e rivedile con contesto."},
        {title:"Comunicazione clienti",body:"Supporta conversazioni più chiare con clienti e partner."},
        {title:"Formazione e istruzione",body:"Aiuta chi apprende a seguire sessioni multilingue e rivedere note."},
        {title:"Operazioni e supporto",body:"Documenta discussioni multilingue per passaggi di consegna e follow-up."}
      ],note:"Scenari illustrativi. I risultati reali dipendono da configurazione e condizioni audio."}
    ]},
    "zh-CN":{eyebrow:"使用场景",title:"Tarjuman 适用的场景",body:"多语言转写、翻译与笔记带来清晰度的实际场景。",sections:[
      {eyebrow:"场景",title:"为真实沟通而建",body:"",cards:[
        {title:"国际商务会议",body:"当团队跨语言协作时保持干系人一致。"},
        {title:"远程多语言团队",body:"让日常站会和项目沟通更易跟进。"},
        {title:"访谈与研究",body:"捕获口头回答并结合上下文回顾。"},
        {title:"客户沟通",body:"支持与客户和合作伙伴更清晰的对话。"},
        {title:"教育与培训",body:"帮助学习者跟进多语言课程并回顾笔记。"},
        {title:"运营与支持",body:"记录多语言讨论以便交接与跟进。"}
      ],note:"示意场景。实际结果取决于配置和音频条件。"}
    ]}
  }),
  "offline-ai": mk({
    en:{eyebrow:"Offline AI",title:"Local-first and offline-oriented processing",body:"Tarjuman is designed to make local and provider-based processing choices visible.",sections:[
      {eyebrow:"Approach",title:"Control over processing",body:"",cards:[
        {title:"Local-first mindset",body:"Keep workflows close to your device when local engines are available."},
        {title:"Provider choice",body:"Choose local or cloud providers based on your needs and constraints."},
        {title:"Visible behavior",body:"The product should make it clear which provider is used."},
        {title:"Practical limits",body:"Offline capability depends on device, models, and configured engines."}
      ],note:"No claim of full offline support for every feature or language."}
    ]},
    fr:{eyebrow:"IA hors ligne",title:"Traitement local d’abord et orienté hors ligne",body:"Tarjuman rend visibles les choix entre traitement local et fournisseurs.",sections:[
      {eyebrow:"Approche",title:"Contrôle du traitement",body:"",cards:[
        {title:"Esprit local d’abord",body:"Gardez les flux proches de l’appareil quand des moteurs locaux sont disponibles."},
        {title:"Choix du fournisseur",body:"Choisissez local ou cloud selon vos besoins et contraintes."},
        {title:"Comportement visible",body:"Le produit doit indiquer clairement quel fournisseur est utilisé."},
        {title:"Limites pratiques",body:"La capacité hors ligne dépend de l’appareil, des modèles et des moteurs configurés."}
      ],note:"Aucune promesse de support hors ligne complet pour chaque fonctionnalité ou langue."}
    ]},
    ar:{eyebrow:"ذكاء اصطناعي دون اتصال",title:"معالجة محلية أولًا وموجهة للعمل دون اتصال",body:"صُمم Tarjuman لجعل خيارات المعالجة المحلية والمعتمدة على المزود واضحة.",sections:[
      {eyebrow:"النهج",title:"التحكم في المعالجة",body:"",cards:[
        {title:"عقلية محلية أولًا",body:"أبقِ سير العمل قريبًا من جهازك عند توفر محركات محلية."},
        {title:"اختيار المزود",body:"اختر مزودًا محليًا أو سحابيًا حسب احتياجاتك وقيودك."},
        {title:"سلوك مرئي",body:"يجب أن يوضح المنتج المزود المستخدم."},
        {title:"حدود عملية",body:"تعتمد القدرة دون اتصال على الجهاز والنماذج والمحركات المُعدة."}
      ],note:"لا يوجد ادعاء بدعم كامل دون اتصال لكل ميزة أو لغة."}
    ]},
    it:{eyebrow:"IA offline",title:"Elaborazione locale-first e orientata offline",body:"Tarjuman è progettato per rendere visibili le scelte tra elaborazione locale e provider.",sections:[
      {eyebrow:"Approccio",title:"Controllo sull’elaborazione",body:"",cards:[
        {title:"Mentalità locale-first",body:"Mantieni i flussi vicini al dispositivo quando sono disponibili motori locali."},
        {title:"Scelta provider",body:"Scegli provider locali o cloud in base a esigenze e vincoli."},
        {title:"Comportamento visibile",body:"Il prodotto deve chiarire quale provider è usato."},
        {title:"Limiti pratici",body:"La capacità offline dipende da dispositivo, modelli e motori configurati."}
      ],note:"Nessuna promessa di supporto offline completo per ogni funzione o lingua."}
    ]},
    "zh-CN":{eyebrow:"离线 AI",title:"本地优先与面向离线的处理",body:"Tarjuman 旨在让本地与提供方处理选择清晰可见。",sections:[
      {eyebrow:"方法",title:"对处理方式的控制",body:"",cards:[
        {title:"本地优先思路",body:"在本地引擎可用时，让工作流尽量贴近设备。"},
        {title:"提供方选择",body:"根据需求和约束选择本地或云端提供方。"},
        {title:"可见行为",body:"产品应清楚说明当前使用的提供方。"},
        {title:"实际限制",body:"离线能力取决于设备、模型和已配置引擎。"}
      ],note:"不宣称每项功能或每种语言都完全离线支持。"}
    ]}
  }),
  "privacy-policy": mk({
    en:{eyebrow:"Privacy policy",title:"Privacy and data handling",body:"How Tarjuman approaches data handling in the product and on this website.",sections:[
      {eyebrow:"Product",title:"Product data handling",body:"Tarjuman is designed as a local-first product. Data handling depends on your configuration and selected providers.",bullets:["Local-first workflows aim to keep meeting data under your control.","If you enable cloud providers, data required for processing may be sent to that provider.","Review provider settings before processing sensitive content.","This pre-release website does not require account creation."]},
      {eyebrow:"Website",title:"Website information",body:"This website provides product information and documentation.",bullets:["No fake tracking claims are made on this page.","Essential hosting logs may be processed by infrastructure providers.","Contact and legal details will be updated as official channels are published."]}
    ]},
    fr:{eyebrow:"Politique de confidentialité",title:"Confidentialité et traitement des données",body:"Comment Tarjuman aborde le traitement des données dans le produit et sur ce site.",sections:[
      {eyebrow:"Produit",title:"Traitement des données produit",body:"Tarjuman est conçu comme un produit local d’abord. Le traitement dépend de votre configuration et des fournisseurs choisis.",bullets:["Les flux local d’abord visent à garder les données de réunion sous votre contrôle.","Si vous activez des fournisseurs cloud, les données nécessaires peuvent être envoyées à ce fournisseur.","Vérifiez les paramètres fournisseur avant un contenu sensible.","Ce site de préversion ne nécessite pas de création de compte."]},
      {eyebrow:"Site",title:"Informations site",body:"Ce site fournit des informations produit et de la documentation.",bullets:["Aucune promesse de suivi trompeuse n’est faite sur cette page.","Des journaux d’hébergement essentiels peuvent être traités par les fournisseurs d’infrastructure.","Les coordonnées et mentions légales seront mises à jour lors de la publication des canaux officiels."]}
    ]},
    ar:{eyebrow:"سياسة الخصوصية",title:"الخصوصية ومعالجة البيانات",body:"كيف يتعامل Tarjuman مع معالجة البيانات في المنتج وعلى هذا الموقع.",sections:[
      {eyebrow:"المنتج",title:"معالجة بيانات المنتج",body:"صُمم Tarjuman كمنتج محلي أولًا. تعتمد معالجة البيانات على إعداداتك والمزودين المختارين.",bullets:["تهدف سير العمل المحلية أولًا إلى إبقاء بيانات الاجتماعات تحت سيطرتك.","إذا فعّلت مزودين سحابيّين، قد تُرسل البيانات المطلوبة للمعالجة إلى ذلك المزود.","راجع إعدادات المزود قبل معالجة محتوى حساس.","لا يتطلب موقع ما قبل الإصدار هذا إنشاء حساب."]},
      {eyebrow:"الموقع",title:"معلومات الموقع",body:"يوفر هذا الموقع معلومات المنتج والتوثيق.",bullets:["لا تقدم هذه الصفحة ادعاءات تتبع مضللة.","قد تتم معالجة سجلات الاستضافة الأساسية بواسطة مزودي البنية التحتية.","سيتم تحديث تفاصيل الاتصال والمعلومات القانونية عند نشر القنوات الرسمية."]}
    ]},
    it:{eyebrow:"Informativa privacy",title:"Privacy e trattamento dati",body:"Come Tarjuman affronta il trattamento dati nel prodotto e su questo sito.",sections:[
      {eyebrow:"Prodotto",title:"Trattamento dati prodotto",body:"Tarjuman è progettato come prodotto locale-first. Il trattamento dipende da configurazione e provider selezionati.",bullets:["I flussi locale-first mirano a mantenere i dati riunione sotto il tuo controllo.","Se abiliti provider cloud, i dati necessari possono essere inviati a quel provider.","Controlla le impostazioni provider prima di contenuti sensibili.","Questo sito pre-release non richiede creazione account."]},
      {eyebrow:"Sito",title:"Informazioni sito",body:"Questo sito fornisce informazioni prodotto e documentazione.",bullets:["Nessuna affermazione di tracciamento ingannevole è fatta in questa pagina.","Log essenziali di hosting possono essere trattati dai provider infrastrutturali.","Contatti e dettagli legali saranno aggiornati quando i canali ufficiali saranno pubblicati."]}
    ]},
    "zh-CN":{eyebrow:"隐私政策",title:"隐私与数据处理",body:"Tarjuman 在产品与本网站中的数据处理方式。",sections:[
      {eyebrow:"产品",title:"产品数据处理",body:"Tarjuman 以本地优先产品方式设计。数据处理取决于你的配置和所选提供方。",bullets:["本地优先流程旨在让会议数据保持在你的控制之下。","如果启用云端提供方，处理所需数据可能发送给该提供方。","处理敏感内容前请检查提供方设置。","此预发布网站不要求创建账户。"]},
      {eyebrow:"网站",title:"网站信息",body:"本网站提供产品信息与文档。",bullets:["本页面不作虚假跟踪声明。","基础托管日志可能由基础设施提供方处理。","联系方式与法律信息将在官方渠道发布后更新。"]}
    ]}
  }),
  accessibility: mk({
    en:{eyebrow:"Accessibility",title:"Accessibility and language access",body:"Tarjuman aims to make multilingual meeting content easier to follow and review.",sections:[
      {eyebrow:"Interface",title:"Accessible product direction",body:"",cards:[
        {title:"Readable UI",body:"Clear typography, contrast-aware dark theme, and structured layouts."},
        {title:"Keyboard-friendly desktop",body:"Desktop workflow includes keyboard-friendly navigation patterns."},
        {title:"RTL support",body:"Arabic interface support includes right-to-left layout."},
        {title:"Multilingual interface",body:"Interface localization supports English, French, Arabic, Italian, and Simplified Chinese."}
      ]},
      {eyebrow:"Limitations",title:"Known pre-release limits",body:"Accessibility is an ongoing effort.",bullets:["Automated and manual audits should be run before release claims.","Screen-reader and assistive technology verification is part of QA.","Report issues through official project channels when available."]}
    ]},
    fr:{eyebrow:"Accessibilité",title:"Accessibilité et accès linguistique",body:"Tarjuman vise à rendre le contenu de réunion multilingue plus facile à suivre et relire.",sections:[
      {eyebrow:"Interface",title:"Direction produit accessible",body:"",cards:[
        {title:"UI lisible",body:"Typographie claire, thème sombre contrasté et mises en page structurées."},
        {title:"Desktop clavier-friendly",body:"Le workflow desktop inclut des patterns de navigation clavier."},
        {title:"Support RTL",body:"L’interface arabe inclut la mise en page droite-à-gauche."},
        {title:"Interface multilingue",body:"La localisation couvre anglais, français, arabe, italien et chinois simplifié."}
      ]},
      {eyebrow:"Limites",title:"Limites connues de préversion",body:"L’accessibilité est un effort continu.",bullets:["Des audits automatiques et manuels doivent être exécutés avant toute déclaration release.","La vérification lecteurs d’écran et technologies d’assistance fait partie de la QA.","Signalez les problèmes via les canaux officiels lorsqu’ils sont disponibles."]}
    ]},
    ar:{eyebrow:"إمكانية الوصول",title:"إمكانية الوصول والوصول اللغوي",body:"يهدف Tarjuman إلى جعل محتوى الاجتماعات متعددة اللغات أسهل في المتابعة والمراجعة.",sections:[
      {eyebrow:"الواجهة",title:"اتجاه منتج قابل للوصول",body:"",cards:[
        {title:"واجهة مقروءة",body:"طباعة واضحة، سمة داكنة مراعية للتباين، وتخطيطات منظمة."},
        {title:"سطح مكتب مناسب للوحة المفاتيح",body:"يتضمن سير عمل سطح المكتب أنماط تنقل بلوحة المفاتيح."},
        {title:"دعم RTL",body:"دعم واجهة العربية يتضمن تخطيط من اليمين إلى اليسار."},
        {title:"واجهة متعددة اللغات",body:"يدعم توطين الواجهة الإنجليزية والفرنسية والعربية والإيطالية والصينية المبسطة."}
      ]},
      {eyebrow:"القيود",title:"قيود معروفة قبل الإصدار",body:"إمكانية الوصول جهد مستمر.",bullets:["يجب تشغيل عمليات تدقيق آلية ويدوية قبل ادعاءات الإصدار.","التحقق من قارئات الشاشة والتقنيات المساعدة جزء من QA.","أبلغ عن المشكلات عبر قنوات المشروع الرسمية عند توفرها."]}
    ]},
    it:{eyebrow:"Accessibilità",title:"Accessibilità e accesso linguistico",body:"Tarjuman mira a rendere i contenuti riunione multilingue più facili da seguire e rivedere.",sections:[
      {eyebrow:"Interfaccia",title:"Direzione prodotto accessibile",body:"",cards:[
        {title:"UI leggibile",body:"Tipografia chiara, tema scuro attento al contrasto e layout strutturati."},
        {title:"Desktop keyboard-friendly",body:"Il flusso desktop include pattern di navigazione da tastiera."},
        {title:"Supporto RTL",body:"Il supporto interfaccia araba include layout destra-sinistra."},
        {title:"Interfaccia multilingue",body:"La localizzazione supporta inglese, francese, arabo, italiano e cinese semplificato."}
      ]},
      {eyebrow:"Limiti",title:"Limiti noti pre-release",body:"L’accessibilità è un impegno continuo.",bullets:["Audit automatici e manuali devono essere eseguiti prima di claim di rilascio.","La verifica con screen reader e tecnologie assistive fa parte della QA.","Segnala problemi tramite canali ufficiali quando disponibili."]}
    ]},
    "zh-CN":{eyebrow:"无障碍",title:"无障碍与语言可及性",body:"Tarjuman 旨在让多语言会议内容更易跟进和回顾。",sections:[
      {eyebrow:"界面",title:"可访问的产品方向",body:"",cards:[
        {title:"可读界面",body:"清晰排版、注意对比度的深色主题和结构化布局。"},
        {title:"键盘友好桌面端",body:"桌面流程包含键盘友好的导航模式。"},
        {title:"RTL 支持",body:"阿拉伯语界面支持包含从右到左布局。"},
        {title:"多语言界面",body:"界面本地化支持英语、法语、阿拉伯语、意大利语和简体中文。"}
      ]},
      {eyebrow:"限制",title:"已知预发布限制",body:"无障碍是持续工作。",bullets:["发布声明前应运行自动与手动审计。","屏幕阅读器与辅助技术验证属于 QA。","可通过官方项目渠道报告问题（可用时）。"]}
    ]}
  }),
};
