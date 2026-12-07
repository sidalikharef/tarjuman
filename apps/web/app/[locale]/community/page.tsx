import { SiteShell, PageHeader } from "../../components/site-shell";
import { normalizeLocale, type Locale } from "@tarjuman/i18n";
import Link from "next/link";

const copy = {
  en:{eyebrow:"Community",title:"Built in the open direction",body:"Tarjuman is being developed with a practical, product-first approach. Public updates and verified releases will appear through official channels.",items:[
    {title:"Product updates",body:"Follow roadmap and changelog pages for verified progress.",href:"/en/changelog",label:"See changelog"},
    {title:"Documentation",body:"Read product and developer documentation as it becomes available.",href:"/en/docs",label:"Read docs"},
    {title:"Feedback",body:"Use the contact page for product questions. Public community channels will be listed when available.",href:"/en/contact",label:"Contact"},
  ]},
  fr:{eyebrow:"Communauté",title:"Construit dans une direction ouverte",body:"Tarjuman est développé avec une approche pratique, produit d’abord. Les mises à jour publiques et versions vérifiées apparaîtront via les canaux officiels.",items:[
    {title:"Mises à jour produit",body:"Suivez la feuille de route et le changelog pour les progrès vérifiés.",href:"/fr/changelog",label:"Voir le changelog"},
    {title:"Documentation",body:"Lisez la documentation produit et développeur au fur et à mesure.",href:"/fr/docs",label:"Lire la doc"},
    {title:"Retours",body:"Utilisez la page contact pour les questions produit. Les canaux communautaires publics seront listés quand disponibles.",href:"/fr/contact",label:"Contact"},
  ]},
  ar:{eyebrow:"المجتمع",title:"يُبنى باتجاه مفتوح",body:"يتم تطوير Tarjuman بنهج عملي يضع المنتج أولًا. ستظهر التحديثات العامة والإصدارات المُتحقق منها عبر القنوات الرسمية.",items:[
    {title:"تحديثات المنتج",body:"تابع خارطة الطريق وسجل التغييرات للتقدم المُتحقق منه.",href:"/ar/changelog",label:"عرض سجل التغييرات"},
    {title:"التوثيق",body:"اقرأ توثيق المنتج والمطورين عند توفره.",href:"/ar/docs",label:"قراءة التوثيق"},
    {title:"الملاحظات",body:"استخدم صفحة التواصل لأسئلة المنتج. ستُدرج قنوات المجتمع العامة عند توفرها.",href:"/ar/contact",label:"تواصل"},
  ]},
  it:{eyebrow:"Community",title:"Costruito in direzione aperta",body:"Tarjuman è sviluppato con un approccio pratico, product-first. Aggiornamenti pubblici e release verificate appariranno sui canali ufficiali.",items:[
    {title:"Aggiornamenti prodotto",body:"Segui roadmap e changelog per progressi verificati.",href:"/it/changelog",label:"Vedi changelog"},
    {title:"Documentazione",body:"Leggi la documentazione prodotto e sviluppatori quando disponibile.",href:"/it/docs",label:"Leggi docs"},
    {title:"Feedback",body:"Usa la pagina contatto per domande prodotto. I canali community pubblici saranno elencati quando disponibili.",href:"/it/contact",label:"Contatto"},
  ]},
  "zh-CN":{eyebrow:"社区",title:"以开放方向构建",body:"Tarjuman 以务实、产品优先的方式开发。公开更新与已验证发布将通过官方渠道公布。",items:[
    {title:"产品更新",body:"关注路线图与更新日志了解已验证进展。",href:"/zh-cn/changelog",label:"查看更新日志"},
    {title:"文档",body:"阅读产品与开发者文档（可用时）。",href:"/zh-cn/docs",label:"阅读文档"},
    {title:"反馈",body:"使用联系页面提交产品问题。公共社区渠道可用时将列出。",href:"/zh-cn/contact",label:"联系"},
  ]},
} as const;

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const c = copy[locale];
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={c.eyebrow} title={c.title} description={c.body} />
      <section className="py-14 grid gap-6 md:grid-cols-3">
        {c.items.map((item) => (
          <div key={item.title} className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
            <h2 className="font-semibold">{item.title}</h2>
            <p className="mt-2 text-sm text-[#B8B8CC] leading-6">{item.body}</p>
            <Link href={item.href} className="mt-4 inline-flex text-sm text-[#C4B5FD] hover:text-white">{item.label} →</Link>
          </div>
        ))}
      </section>
    </SiteShell>
  );
}
