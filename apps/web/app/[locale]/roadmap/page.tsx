import { SiteShell, PageHeader } from "../../components/site-shell";
import { normalizeLocale, type Locale } from "@tarjuman/i18n";

const copy = {
  en:{eyebrow:"Roadmap",title:"What we’re building",body:"A transparent view of what is planned, in progress, and delivered. Dates and availability depend on verified milestones.",cols:["Now","Next","Later"],items:[
    {status:"Now",title:"Core meeting workflow",body:"Reliable recording, transcript review, translation, and notes in desktop and mobile experiences."},
    {status:"Now",title:"International product website",body:"Localized website with product information, docs, and verified release status."},
    {status:"Next",title:"Verified desktop releases",body:"Signed/packaged desktop builds published after platform verification."},
    {status:"Next",title:"Mobile release readiness",body:"Store-ready mobile builds after QA, permissions, and release checks pass."},
    {status:"Later",title:"Broader language coverage",body:"Expanded interface and processing language support through verified milestones."},
    {status:"Later",title:"API/SDK public availability",body:"Public developer packages and endpoints after production verification."},
  ]},
  fr:{eyebrow:"Feuille de route",title:"Ce que nous construisons",body:"Une vue transparente de ce qui est prévu, en cours et livré. Les dates dépendent de jalons vérifiés.",cols:["Maintenant","Ensuite","Plus tard"],items:[
    {status:"Now",title:"Workflow de réunion principal",body:"Enregistrement fiable, relecture, traduction et notes sur desktop et mobile."},
    {status:"Now",title:"Site produit international",body:"Site localisé avec infos produit, docs et statut de version vérifié."},
    {status:"Next",title:"Versions desktop vérifiées",body:"Builds desktop signés/packagés publiés après vérification plateforme."},
    {status:"Next",title:"Préparation release mobile",body:"Builds mobiles prêts store après QA, permissions et contrôles."},
    {status:"Later",title:"Couverture linguistique élargie",body:"Support de langues étendu via des jalons vérifiés."},
    {status:"Later",title:"Disponibilité publique API/SDK",body:"Packages et endpoints publics après vérification production."},
  ]},
  ar:{eyebrow:"خارطة الطريق",title:"ما الذي نبنيه",body:"عرض شفاف لما هو مخطط له وقيد التنفيذ ومُسلّم. تعتمد التواريخ على مراحل مُتحقق منها.",cols:["الآن","التالي","لاحقًا"],items:[
    {status:"Now",title:"سير عمل الاجتماع الأساسي",body:"تسجيل موثوق ومراجعة النص والترجمة والملاحظات على سطح المكتب والجوال."},
    {status:"Now",title:"موقع منتج دولي",body:"موقع مترجم بمعلومات المنتج والتوثيق وحالة إصدار مُتحقق منها."},
    {status:"Next",title:"إصدارات سطح مكتب مُتحقق منها",body:"نشر بناءات سطح مكتب موقعة/مُعبأة بعد التحقق من المنصة."},
    {status:"Next",title:"جاهزية إصدار الجوال",body:"بناءات جوال جاهزة للمتاجر بعد اجتياز QA والأذونات وفحوصات الإصدار."},
    {status:"Later",title:"تغطية لغوية أوسع",body:"توسيع دعم لغات الواجهة والمعالجة عبر مراحل مُتحقق منها."},
    {status:"Later",title:"توفر API/SDK العام",body:"حزم ونقاط نهاية عامة للمطورين بعد التحقق الإنتاجي."},
  ]},
  it:{eyebrow:"Roadmap",title:"Cosa stiamo costruendo",body:"Una vista trasparente di ciò che è pianificato, in corso e consegnato. Date e disponibilità dipendono da milestone verificate.",cols:["Ora","Prossimo","Più avanti"],items:[
    {status:"Now",title:"Flusso riunione principale",body:"Registrazione affidabile, revisione trascrizione, traduzione e note su desktop e mobile."},
    {status:"Now",title:"Sito prodotto internazionale",body:"Sito localizzato con info prodotto, docs e stato release verificato."},
    {status:"Next",title:"Release desktop verificate",body:"Build desktop firmate/impacchettate pubblicate dopo verifica piattaforma."},
    {status:"Next",title:"Readiness release mobile",body:"Build mobile pronte per store dopo QA, permessi e controlli release."},
    {status:"Later",title:"Copertura linguistica più ampia",body:"Supporto lingue ampliato tramite milestone verificate."},
    {status:"Later",title:"Disponibilità pubblica API/SDK",body:"Package ed endpoint pubblici dopo verifica produzione."},
  ]},
  "zh-CN":{eyebrow:"路线图",title:"我们正在构建什么",body:"透明展示计划中、进行中与已交付内容。日期与可用性取决于已验证里程碑。",cols:["现在","下一步","之后"],items:[
    {status:"Now",title:"核心会议流程",body:"在桌面与移动端提供可靠录制、转写审阅、翻译与笔记。"},
    {status:"Now",title:"国际化产品网站",body:"包含产品信息、文档与已验证发布状态的本地化网站。"},
    {status:"Next",title:"已验证桌面发布",body:"平台验证后发布签名/打包桌面构建。"},
    {status:"Next",title:"移动端发布就绪",body:"QA、权限与发布检查通过后提供商店就绪构建。"},
    {status:"Later",title:"更广语言覆盖",body:"通过已验证里程碑扩展界面与处理语言支持。"},
    {status:"Later",title:"API/SDK 公开可用",body:"生产验证后提供公开开发者包与端点。"},
  ]},
} as const;
const statusLabel = {Now:{en:"In progress",fr:"En cours",ar:"قيد التنفيذ",it:"In corso","zh-CN":"进行中"},Next:{en:"Next",fr:"Ensuite",ar:"التالي",it:"Prossimo","zh-CN":"下一步"},Later:{en:"Planned",fr:"Prévu",ar:"مخطط",it:"Pianificato","zh-CN":"计划中"}} as const;
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const c = copy[locale];
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={c.eyebrow} title={c.title} description={c.body} />
      <section className="py-14 grid gap-6 md:grid-cols-3">
        {c.cols.map((col, i) => {
          const key = (["Now","Next","Later"] as const)[i];
          return (
          <div key={col} className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/50 p-6">
            <h2 className="font-semibold text-[#A78BFA] mb-4">{col}</h2>
            <div className="space-y-4">{c.items.filter(it=>it.status===key).map((item) => (
              <div key={item.title} className="border-t border-[#2A2B42] pt-4 first:border-t-0 first:pt-0">
                <div className="text-xs text-[#9696AE] mb-1">{statusLabel[key][locale]}</div>
                <div className="font-medium text-sm">{item.title}</div>
                <p className="mt-1 text-sm text-[#B8B8CC] leading-6">{item.body}</p>
              </div>
            ))}</div>
          </div>);
        })}
      </section>
    </SiteShell>
  );
}
