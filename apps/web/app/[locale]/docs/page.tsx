import { SiteShell, PageHeader } from "../../components/site-shell";
import { normalizeLocale, type Locale } from "@tarjuman/i18n";
import Link from "next/link";

const copy = {
  en:{eyebrow:"Documentation",title:"Learn how Tarjuman works",body:"Guides for getting started, using meetings, configuring languages, and understanding privacy and AI providers.",sections:[
    {title:"Getting started",links:[["/en/how-it-works","How Tarjuman works","Capture, transcribe, translate, and summarize."],["/en/downloads","Downloads","Desktop and mobile availability."]]},
    {title:"Product",links:[["/en/transcription","Transcription","Live speech-to-text for meetings."],["/en/translation","Translation","Side-by-side multilingual understanding."],["/en/notes","AI notes","Summaries and action items."]]},
    {title:"Developers & trust",links:[["/en/developers","Developers","API and integration overview."],["/en/api","API","API surface and status."],["/en/privacy-policy","Privacy policy","Data handling and provider choices."]]},
  ]},
  fr:{eyebrow:"Documentation",title:"Comprendre le fonctionnement de Tarjuman",body:"Guides pour démarrer, utiliser les réunions, configurer les langues et comprendre la confidentialité et les fournisseurs IA.",sections:[
    {title:"Bien démarrer",links:[["/fr/how-it-works","Comment ça marche","Capter, transcrire, traduire et résumer."],["/fr/downloads","Téléchargements","Disponibilité desktop et mobile."]]},
    {title:"Produit",links:[["/fr/transcription","Transcription","Parole en texte en direct."],["/fr/translation","Traduction","Compréhension multilingue côte à côte."],["/fr/notes","Notes IA","Résumés et actions."]]},
    {title:"Développeurs & confiance",links:[["/fr/developers","Développeurs","Aperçu API et intégrations."],["/fr/api","API","Surface et statut API."],["/fr/privacy-policy","Politique de confidentialité","Traitement des données et fournisseurs."]]},
  ]},
  ar:{eyebrow:"التوثيق",title:"تعرّف على كيفية عمل Tarjuman",body:"أدلة للبدء واستخدام الاجتماعات وتكوين اللغات وفهم الخصوصية ومزودي الذكاء الاصطناعي.",sections:[
    {title:"البدء",links:[["/ar/how-it-works","كيف يعمل","التقاط، نسخ، ترجمة، وتلخيص."],["/ar/downloads","التنزيلات","توفر سطح المكتب والجوال."]]},
    {title:"المنتج",links:[["/ar/transcription","النسخ","تحويل الكلام إلى نص مباشرة."],["/ar/translation","الترجمة","فهم متعدد اللغات جنبًا إلى جنب."],["/ar/notes","ملاحظات الذكاء الاصطناعي","ملخصات وبنود عمل."]]},
    {title:"المطورون والثقة",links:[["/ar/developers","المطورون","نظرة عامة على API والتكاملات."],["/ar/api","API","سطح API والحالة."],["/ar/privacy-policy","سياسة الخصوصية","معالجة البيانات وخيارات المزود."]]},
  ]},
  it:{eyebrow:"Documentazione",title:"Scopri come funziona Tarjuman",body:"Guide per iniziare, usare le riunioni, configurare le lingue e capire privacy e provider IA.",sections:[
    {title:"Per iniziare",links:[["/it/how-it-works","Come funziona","Cattura, trascrivi, traduci e riassumi."],["/it/downloads","Download","Disponibilità desktop e mobile."]]},
    {title:"Prodotto",links:[["/it/transcription","Trascrizione","Speech-to-text live per riunioni."],["/it/translation","Traduzione","Comprensione multilingue affiancata."],["/it/notes","Note IA","Riepiloghi e azioni."]]},
    {title:"Sviluppatori e fiducia",links:[["/it/developers","Sviluppatori","Panoramica API e integrazioni."],["/it/api","API","Superficie e stato API."],["/it/privacy-policy","Informativa privacy","Gestione dati e provider."]]},
  ]},
  "zh-CN":{eyebrow:"文档",title:"了解 Tarjuman 如何工作",body:"关于入门、会议使用、语言配置以及隐私与 AI 提供方的指南。",sections:[
    {title:"入门",links:[["/zh-cn/how-it-works","工作原理","采集、转写、翻译与总结。"],["/zh-cn/downloads","下载","桌面与移动端可用性。"]]},
    {title:"产品",links:[["/zh-cn/transcription","转写","会议实时语音转文本。"],["/zh-cn/translation","翻译","并排多语言理解。"],["/zh-cn/notes","AI 笔记","摘要与行动项。"]]},
    {title:"开发者与信任",links:[["/zh-cn/developers","开发者","API 与集成概览。"],["/zh-cn/api","API","API 范围与状态。"],["/zh-cn/privacy-policy","隐私政策","数据处理与提供方选择。"]]},
  ]},
} as const;

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const c = copy[locale];
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={c.eyebrow} title={c.title} description={c.body} />
      <section className="py-14 grid gap-10 lg:grid-cols-3">
        {c.sections.map((s) => (
          <div key={s.title}>
            <h2 className="text-sm font-medium text-[#A78BFA] mb-4">{s.title}</h2>
            <div className="space-y-3">{s.links.map(([href,label,desc]) => (
              <Link key={href} href={href} className="block rounded-xl border border-[#2A2B42] bg-[#15162A]/50 p-4 hover:bg-[#1A1B30] transition-colors">
                <div className="font-medium text-sm">{label}</div><div className="mt-1 text-xs text-[#9696AE] leading-5">{desc}</div>
              </Link>
            ))}</div>
          </div>
        ))}
      </section>
    </SiteShell>
  );
}
