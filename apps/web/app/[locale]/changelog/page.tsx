import { SiteShell, PageHeader } from "../../components/site-shell";
import { normalizeLocale, type Locale } from "@tarjuman/i18n";

const copy = {
  en:{eyebrow:"Changelog",title:"Product updates",body:"Verified milestones and user-visible changes. This page avoids fabricated release claims.",empty:"Public release notes will appear here when verified versions are published.",items:[
    {date:"2026-05",title:"International website foundation",body:"Added multilingual website routes, locale detection, and localized product pages."},
    {date:"2026-05",title:"Web deployment pipeline",body:"Added home-server deployment scripts and public website container setup."},
    {date:"2026-05",title:"Expo mobile stability fix",body:"Fixed Expo config extra handling and added manifest regression checks."},
  ]},
  fr:{eyebrow:"Journal des modifications",title:"Mises à jour produit",body:"Jalons vérifiés et changements visibles. Cette page évite les annonces fictives.",empty:"Les notes de version publiques apparaîtront ici lorsque des versions vérifiées seront publiées.",items:[
    {date:"2026-05",title:"Base du site international",body:"Ajout des routes multilingues, détection de locale et pages produit localisées."},
    {date:"2026-05",title:"Pipeline de déploiement web",body:"Ajout des scripts de déploiement home-server et configuration conteneur site public."},
    {date:"2026-05",title:"Correctif stabilité Expo mobile",body:"Correction de la config Expo extra et ajout de contrôles de régression manifest."},
  ]},
  ar:{eyebrow:"سجل التغييرات",title:"تحديثات المنتج",body:"مراحل مُتحقق منها وتغييرات مرئية للمستخدم. تتجنب هذه الصفحة ادعاءات إصدار مصطنعة.",empty:"ستظهر ملاحظات الإصدار العامة هنا عند نشر نسخ مُتحقق منها.",items:[
    {date:"2026-05",title:"أساس الموقع الدولي",body:"إضافة مسارات موقع متعددة اللغات واكتشاف اللغة وصفحات منتج مترجمة."},
    {date:"2026-05",title:"مسار نشر الويب",body:"إضافة سكربتات نشر الخادم المنزلي وإعداد حاوية الموقع العام."},
    {date:"2026-05",title:"إصلاح استقرار Expo للجوال",body:"إصلاح معالجة extra في إعداد Expo وإضافة فحوص تراجع للـ manifest."},
  ]},
  it:{eyebrow:"Changelog",title:"Aggiornamenti prodotto",body:"Milestone verificate e modifiche visibili all’utente. Questa pagina evita claim di release fittizi.",empty:"Le note di rilascio pubbliche appariranno qui quando versioni verificate saranno pubblicate.",items:[
    {date:"2026-05",title:"Base sito internazionale",body:"Aggiunte route multilingue, rilevamento locale e pagine prodotto localizzate."},
    {date:"2026-05",title:"Pipeline deploy web",body:"Aggiunti script deploy home-server e setup container sito pubblico."},
    {date:"2026-05",title:"Fix stabilità Expo mobile",body:"Corretto handling extra config Expo e aggiunti controlli regressione manifest."},
  ]},
  "zh-CN":{eyebrow:"更新日志",title:"产品更新",body:"已验证里程碑与用户可见变更。本页避免虚构发布声明。",empty:"当已验证版本发布后，公开发布说明将显示在这里。",items:[
    {date:"2026-05",title:"国际化网站基础",body:"新增多语言网站路由、语言检测和本地化产品页面。"},
    {date:"2026-05",title:"Web 部署流水线",body:"新增家庭服务器部署脚本与公共网站容器配置。"},
    {date:"2026-05",title:"Expo 移动端稳定性修复",body:"修复 Expo 配置 extra 处理并新增 manifest 回归检查。"},
  ]},
} as const;
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const c = copy[locale];
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={c.eyebrow} title={c.title} description={c.body} />
      <section className="py-14 space-y-4 max-w-4xl">
        {c.items.map((i) => (
          <div key={i.title} className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/50 p-6">
            <div className="text-xs text-[#A78BFA] mb-2">{i.date}</div>
            <h2 className="font-semibold">{i.title}</h2>
            <p className="mt-2 text-sm leading-6 text-[#B8B8CC]">{i.body}</p>
          </div>
        ))}
        <p className="text-sm text-[#8D8DA5] pt-4">{c.empty}</p>
      </section>
    </SiteShell>
  );
}
