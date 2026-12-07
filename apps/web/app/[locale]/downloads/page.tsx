import { SiteShell, PageHeader } from "../../components/site-shell";
import { normalizeLocale, type Locale } from "@tarjuman/i18n";
import { Monitor, Smartphone, Apple } from "lucide-react";

const copy = {
  en:{eyebrow:"Downloads",title:"Get Tarjuman",body:"Desktop and mobile downloads are being prepared. All packages will be published here after verified packaging and release checks.",free:"Free to use at launch",freeBody:"Tarjuman is planned to be free to use at launch. Download links will appear here when verified builds are ready.",req:"System requirements",reqBody:"Official system requirements will be published with each verified release. Current development targets include modern Linux, Windows, macOS, Android, and iOS platforms.",channels:"Release channels",channelsBody:"Stable, beta, and development channels will be documented here once public releases begin.",status:"Coming soon",platforms:[
    {name:"Linux",icon:"monitor",note:"Linux packages are being prepared and will be published after verification.",items:["AppImage","DEB","RPM"]},
    {name:"Windows",icon:"monitor",note:"Windows installer availability will be announced after verified packaging.",items:["Windows installer"]},
    {name:"macOS",icon:"apple",note:"macOS builds will be published after Apple platform verification.",items:["Apple Silicon","Intel"]},
    {name:"Android",icon:"phone",note:"Android distribution will be announced after mobile release readiness.",items:["Google Play","APK"]},
    {name:"iOS",icon:"phone",note:"iOS availability will be announced after TestFlight/App Store readiness.",items:["App Store"]},
  ]},
  fr:{eyebrow:"Téléchargements",title:"Obtenir Tarjuman",body:"Les téléchargements desktop et mobile sont en préparation. Tous les paquets seront publiés ici après vérification.",free:"Gratuit au lancement",freeBody:"Tarjuman prévoit d’être gratuit au lancement. Les liens apparaîtront ici lorsque des builds vérifiés seront prêts.",req:"Configuration requise",reqBody:"La configuration officielle sera publiée avec chaque version vérifiée. Les cibles actuelles incluent Linux, Windows, macOS, Android et iOS modernes.",channels:"Canaux de version",channelsBody:"Les canaux stable, bêta et développement seront documentés ici au début des versions publiques.",status:"Bientôt disponible",platforms:[
    {name:"Linux",icon:"monitor",note:"Les paquets Linux sont en préparation et seront publiés après vérification.",items:["AppImage","DEB","RPM"]},
    {name:"Windows",icon:"monitor",note:"La disponibilité de l’installateur Windows sera annoncée après packaging vérifié.",items:["Installateur Windows"]},
    {name:"macOS",icon:"apple",note:"Les builds macOS seront publiés après vérification Apple.",items:["Apple Silicon","Intel"]},
    {name:"Android",icon:"phone",note:"La distribution Android sera annoncée après préparation mobile.",items:["Google Play","APK"]},
    {name:"iOS",icon:"phone",note:"La disponibilité iOS sera annoncée après préparation TestFlight/App Store.",items:["App Store"]},
  ]},
  ar:{eyebrow:"التنزيلات",title:"احصل على Tarjuman",body:"يتم تجهيز تنزيلات سطح المكتب والجوال. ستُنشر جميع الحزم هنا بعد التحقق.",free:"مجاني عند الإطلاق",freeBody:"من المخطط أن يكون Tarjuman مجانيًا عند الإطلاق. ستظهر الروابط هنا عندما تصبح البناءات المُتحقق منها جاهزة.",req:"متطلبات النظام",reqBody:"ستُنشر المتطلبات الرسمية مع كل إصدار مُتحقق منه. تشمل الأهداف الحالية Linux وWindows وmacOS وAndroid وiOS الحديثة.",channels:"قنوات الإصدار",channelsBody:"ستُوثق قنوات المستقر والبيتا والتطوير هنا عند بدء الإصدارات العامة.",status:"قريبًا",platforms:[
    {name:"Linux",icon:"monitor",note:"حزم Linux قيد التجهيز وستُنشر بعد التحقق.",items:["AppImage","DEB","RPM"]},
    {name:"Windows",icon:"monitor",note:"سيتم الإعلان عن مثبت Windows بعد التحقق من الحزم.",items:["مثبت Windows"]},
    {name:"macOS",icon:"apple",note:"ستُنشر بناءات macOS بعد التحقق من منصة Apple.",items:["Apple Silicon","Intel"]},
    {name:"Android",icon:"phone",note:"سيتم الإعلان عن توزيع Android بعد جاهزية إصدار الجوال.",items:["Google Play","APK"]},
    {name:"iOS",icon:"phone",note:"سيتم الإعلان عن توفر iOS بعد جاهزية TestFlight/App Store.",items:["App Store"]},
  ]},
  it:{eyebrow:"Download",title:"Ottieni Tarjuman",body:"I download desktop e mobile sono in preparazione. Tutti i pacchetti saranno pubblicati qui dopo verifica.",free:"Gratuito al lancio",freeBody:"È previsto che Tarjuman sia gratuito al lancio. I link appariranno qui quando le build verificate saranno pronte.",req:"Requisiti di sistema",reqBody:"I requisiti ufficiali saranno pubblicati con ogni release verificata. Gli obiettivi attuali includono Linux, Windows, macOS, Android e iOS moderni.",channels:"Canali di rilascio",channelsBody:"I canali stabile, beta e sviluppo saranno documentati qui quando inizieranno i rilasci pubblici.",status:"Prossimamente",platforms:[
    {name:"Linux",icon:"monitor",note:"I pacchetti Linux sono in preparazione e saranno pubblicati dopo verifica.",items:["AppImage","DEB","RPM"]},
    {name:"Windows",icon:"monitor",note:"La disponibilità dell’installer Windows sarà annunciata dopo packaging verificato.",items:["Installer Windows"]},
    {name:"macOS",icon:"apple",note:"Le build macOS saranno pubblicate dopo verifica piattaforma Apple.",items:["Apple Silicon","Intel"]},
    {name:"Android",icon:"phone",note:"La distribuzione Android sarà annunciata dopo la readiness mobile.",items:["Google Play","APK"]},
    {name:"iOS",icon:"phone",note:"La disponibilità iOS sarà annunciata dopo readiness TestFlight/App Store.",items:["App Store"]},
  ]},
  "zh-CN":{eyebrow:"下载",title:"获取 Tarjuman",body:"桌面与移动端下载正在准备中。所有安装包将在验证后发布于此。",free:"上线时免费使用",freeBody:"Tarjuman 计划在上线时免费使用。验证构建就绪后，下载链接将显示在这里。",req:"系统要求",reqBody:"官方系统要求将随每个已验证版本发布。当前开发目标包括现代 Linux、Windows、macOS、Android 和 iOS 平台。",channels:"发布通道",channelsBody:"公开发布开始后，将在此记录稳定版、测试版和开发通道。",status:"即将推出",platforms:[
    {name:"Linux",icon:"monitor",note:"Linux 安装包正在准备中，验证后发布。",items:["AppImage","DEB","RPM"]},
    {name:"Windows",icon:"monitor",note:"Windows 安装程序将在打包验证后公布。",items:["Windows 安装程序"]},
    {name:"macOS",icon:"apple",note:"macOS 构建将在 Apple 平台验证后发布。",items:["Apple Silicon","Intel"]},
    {name:"Android",icon:"phone",note:"Android 分发将在移动端发布就绪后公布。",items:["Google Play","APK"]},
    {name:"iOS",icon:"phone",note:"iOS 可用性将在 TestFlight/App Store 就绪后公布。",items:["App Store"]},
  ]},
} as const;

const icons = { monitor: Monitor, apple: Apple, phone: Smartphone } as const;

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const c = copy[locale];
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={c.eyebrow} title={c.title} description={c.body} />
      <section className="py-10">
        <div className="rounded-2xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/[0.06] p-6 text-sm text-[#D7D0F2]">
          <strong className="text-white">{c.free}</strong> — {c.freeBody}
        </div>
      </section>
      <section className="pb-16 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {c.platforms.map((p) => { const Icon = icons[p.icon as keyof typeof icons]; return (
          <div key={p.name} className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-lg bg-[#8B5CF6]/15 text-[#A78BFA]"><Icon className="size-5"/></div><h2 className="font-semibold text-lg">{p.name}</h2></div>
              <span className="text-xs rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-2.5 py-1 text-[#C4B5FD]">{c.status}</span>
            </div>
            <p className="mt-4 text-sm leading-6 text-[#B8B8CC]">{p.note}</p>
            <div className="mt-4 flex flex-wrap gap-2">{p.items.map((i) => <span key={i} className="text-xs rounded-md bg-white/[0.04] border border-[#2A2B42] px-2 py-1 text-[#D0D0DE]">{i}</span>)}</div>
            <button disabled className="mt-6 w-full rounded-lg border border-[#3A3B58] bg-white/[0.03] px-4 py-2.5 text-sm text-[#9696AE] cursor-not-allowed">{c.status}</button>
          </div>
        ); })}
      </section>
      <section className="pb-20 border-t border-[#2A2B42] pt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/50 p-6"><h2 className="font-semibold">{c.req}</h2><p className="mt-2 text-sm leading-6 text-[#B8B8CC]">{c.reqBody}</p></div>
        <div className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/50 p-6"><h2 className="font-semibold">{c.channels}</h2><p className="mt-2 text-sm leading-6 text-[#B8B8CC]">{c.channelsBody}</p></div>
      </section>
    </SiteShell>
  );
}
