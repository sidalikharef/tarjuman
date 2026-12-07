import { SiteShell, PageHeader } from "../../components/site-shell";
import { normalizeLocale, type Locale } from "@tarjuman/i18n";

const copy = {
  en:{eyebrow:"Privacy",title:"Local-first by default",body:"Tarjuman is designed to keep meeting data under your control. This page summarizes the product privacy posture; see the full policy for details.",items:[
    {title:"Local data",body:"Meeting records, transcripts, and settings are intended to be stored locally unless you explicitly export or share them."},
    {title:"No hidden uploads",body:"This website does not access private local meeting data. Cloud AI providers are opt-in configuration choices."},
    {title:"Credentials",body:"API keys are intended to be stored securely and never exposed in frontend logs."},
    {title:"Public site",body:"This website provides product information only. It does not offer public accounts, payments, or application downloads yet."}
  ],link:"Read full privacy policy"},
  fr:{eyebrow:"Confidentialité",title:"Local d’abord par défaut",body:"Tarjuman est conçu pour garder les données de réunion sous votre contrôle. Cette page résume la posture confidentialité ; voir la politique complète.",items:[
    {title:"Données locales",body:"Les enregistrements, transcriptions et réglages sont destinés à rester locaux sauf export ou partage explicite."},
    {title:"Aucun envoi caché",body:"Ce site n’accède pas aux données de réunion locales privées. Les fournisseurs IA cloud sont des choix opt-in."},
    {title:"Identifiants",body:"Les clés API doivent être stockées de façon sécurisée et jamais exposées dans les logs frontend."},
    {title:"Site public",body:"Ce site fournit uniquement des informations produit. Il n’offre pas encore de comptes publics, paiements ni téléchargements."}
  ],link:"Lire la politique complète"},
  ar:{eyebrow:"الخصوصية",title:"محلي أولًا افتراضيًا",body:"صُمم Tarjuman لإبقاء بيانات الاجتماعات تحت سيطرتك. تلخص هذه الصفحة موقف الخصوصية؛ راجع السياسة الكاملة للتفاصيل.",items:[
    {title:"بيانات محلية",body:"من المقصود أن تُخزن سجلات الاجتماعات والنصوص والإعدادات محليًا ما لم تصدّرها أو تشاركها صراحة."},
    {title:"لا رفع مخفي",body:"لا يصل هذا الموقع إلى بيانات الاجتماعات المحلية الخاصة. مزودو الذكاء الاصطناعي السحابي خيارات تفعيل اختياري."},
    {title:"بيانات الاعتماد",body:"من المقصود تخزين مفاتيح API بأمان وعدم كشفها في سجلات الواجهة الأمامية."},
    {title:"موقع عام",body:"يوفر هذا الموقع معلومات المنتج فقط. لا يقدم حسابات عامة أو مدفوعات أو تنزيلات تطبيقات بعد."}
  ],link:"اقرأ سياسة الخصوصية الكاملة"},
  it:{eyebrow:"Privacy",title:"Locale-first per impostazione predefinita",body:"Tarjuman è progettato per mantenere i dati delle riunioni sotto il tuo controllo. Questa pagina riassume la postura privacy; vedi la policy completa.",items:[
    {title:"Dati locali",body:"Record, trascrizioni e impostazioni sono pensati per restare locali salvo esportazione o condivisione esplicita."},
    {title:"Nessun upload nascosto",body:"Questo sito non accede ai dati locali privati delle riunioni. I provider AI cloud sono scelte opt-in."},
    {title:"Credenziali",body:"Le chiavi API devono essere archiviate in modo sicuro e mai esposte nei log frontend."},
    {title:"Sito pubblico",body:"Questo sito fornisce solo informazioni prodotto. Non offre ancora account pubblici, pagamenti o download."}
  ],link:"Leggi l’informativa completa"},
  "zh-CN":{eyebrow:"隐私",title:"默认本地优先",body:"Tarjuman 旨在让会议数据保持在你的控制之下。本页概述隐私立场；详情见完整政策。",items:[
    {title:"本地数据",body:"会议记录、转写和设置默认本地存储，除非你明确导出或分享。"},
    {title:"无隐藏上传",body:"本网站不访问私有本地会议数据。云端 AI 提供方为可选配置。"},
    {title:"凭据",body:"API 密钥应安全存储，且绝不在前端日志中暴露。"},
    {title:"公开网站",body:"本网站仅提供产品信息。暂不提供公共账户、支付或应用下载。"}
  ],link:"阅读完整隐私政策"},
} as const;

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const c = copy[locale];
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={c.eyebrow} title={c.title} description={c.body} />
      <section className="py-14 grid gap-6 md:grid-cols-2">
        {c.items.map((item) => (
          <div key={item.title} className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
            <h2 className="font-semibold">{item.title}</h2>
            <p className="mt-2 text-sm text-[#B8B8CC] leading-6">{item.body}</p>
          </div>
        ))}
      </section>
      <a href={`/${locale}/privacy-policy`} className="inline-flex text-sm text-[#C4B5FD] hover:text-white pb-16">{c.link} →</a>
    </SiteShell>
  );
}
