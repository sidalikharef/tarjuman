import { SiteShell, PageHeader } from "../../components/site-shell";
import { normalizeLocale, type Locale } from "@tarjuman/i18n";

const copy = {
  en:{eyebrow:"Supported languages",title:"Built for multilingual communication",body:"Interface languages and speech/translation languages are related but independent settings.",uiTitle:"Interface languages",uiBody:"The product interface is available in these languages. Arabic uses right-to-left layout.",speechTitle:"Speech recognition & translation",speechBody:"Speech recognition and translation language availability depends on the selected provider/model configuration. The interface architecture is extensible to more languages.",extTitle:"Extensible by design",extBody:"The localization architecture can add more locales and regional languages, including Darija, Tamazight, Spanish, German, Turkish, and others as verified.",note:"Language availability for recognition/translation may vary by provider, model, and platform."},
  fr:{eyebrow:"Langues prises en charge",title:"Conçu pour la communication multilingue",body:"Les langues d’interface et de parole/traduction sont liées mais indépendantes.",uiTitle:"Langues d’interface",uiBody:"L’interface produit est disponible dans ces langues. L’arabe utilise la mise en page de droite à gauche.",speechTitle:"Reconnaissance vocale et traduction",speechBody:"La disponibilité des langues de reconnaissance/traduction dépend du fournisseur/modèle configuré. L’architecture est extensible.",extTitle:"Extensible par conception",extBody:"L’architecture de localisation peut ajouter d’autres langues, dont le darija, le tamazight, l’espagnol, l’allemand, le turc, etc.",note:"La disponibilité des langues pour reconnaissance/traduction peut varier selon le fournisseur, le modèle et la plateforme."},
  ar:{eyebrow:"اللغات المدعومة",title:"مبني للتواصل متعدد اللغات",body:"لغات الواجهة ولغات الكلام/الترجمة مرتبطة لكنها مستقلة.",uiTitle:"لغات الواجهة",uiBody:"واجهة المنتج متاحة بهذه اللغات. تستخدم العربية تخطيط من اليمين إلى اليسار.",speechTitle:"التعرف على الكلام والترجمة",speechBody:"يعتمد توفر لغات التعرف على الكلام والترجمة على إعداد المزود/النموذج. البنية قابلة للتوسع.",extTitle:"قابل للتوسع بالتصميم",extBody:"يمكن لبنية التوطين إضافة لغات محلية وإقليمية أخرى، بما فيها الدارجة والأمازيغية والإسبانية والألمانية والتركية وغيرها عند التحقق.",note:"قد يختلف توفر اللغات للتعرف/الترجمة حسب المزود والنموذج والمنصة."},
  it:{eyebrow:"Lingue supportate",title:"Creato per la comunicazione multilingue",body:"Le lingue di interfaccia e parlato/traduzione sono correlate ma indipendenti.",uiTitle:"Lingue dell’interfaccia",uiBody:"L’interfaccia prodotto è disponibile in queste lingue. L’arabo usa layout da destra a sinistra.",speechTitle:"Riconoscimento vocale e traduzione",speechBody:"La disponibilità delle lingue di riconoscimento/traduzione dipende dal provider/modello configurato. L’architettura è estendibile.",extTitle:"Estendibile per progettazione",extBody:"L’architettura di localizzazione può aggiungere altre lingue, incluse darija, tamazight, spagnolo, tedesco, turco e altre dopo verifica.",note:"La disponibilità linguistica per riconoscimento/traduzione può variare per provider, modello e piattaforma."},
  "zh-CN":{eyebrow:"支持语言",title:"为多语言沟通而构建",body:"界面语言与语音/翻译语言相关但相互独立。",uiTitle:"界面语言",uiBody:"产品界面支持以下语言。阿拉伯语使用从右到左布局。",speechTitle:"语音识别与翻译",speechBody:"语音识别与翻译语言可用性取决于所选提供方/模型配置。界面架构可扩展。",extTitle:"可扩展设计",extBody:"本地化架构可添加更多语言和地区语言，包括达里贾语、塔马齐格特语、西班牙语、德语、土耳其语等（经验证后）。",note:"识别/翻译语言可用性可能因提供方、模型和平台而异。"},
} as const;
const uiLangs = [{native:"English",name:"English",dir:"LTR"},{native:"Français",name:"French",dir:"LTR"},{native:"العربية",name:"Arabic",dir:"RTL"},{native:"Italiano",name:"Italian",dir:"LTR"},{native:"简体中文",name:"Chinese (Simplified)",dir:"LTR"}];

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const c = copy[locale];
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={c.eyebrow} title={c.title} description={c.body} />
      <section className="py-14">
        <h2 className="text-2xl font-semibold">{c.uiTitle}</h2>
        <p className="mt-2 text-[#B8B8CC]">{c.uiBody}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {uiLangs.map((l) => (
            <div key={l.name} className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/70 p-5">
              <div className="text-xl font-semibold">{l.native}</div>
              <div className="mt-1 text-sm text-[#B8B8CC]">{l.name}</div>
              <div className="mt-3 text-xs text-[#A78BFA]">{l.dir}</div>
            </div>
          ))}
        </div>
      </section>
      <section className="pb-14 border-t border-[#2A2B42] pt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/50 p-6"><h2 className="font-semibold text-lg">{c.speechTitle}</h2><p className="mt-2 text-sm leading-6 text-[#B8B8CC]">{c.speechBody}</p></div>
        <div className="rounded-2xl border border-[#2A2B42] bg-[#15162A]/50 p-6"><h2 className="font-semibold text-lg">{c.extTitle}</h2><p className="mt-2 text-sm leading-6 text-[#B8B8CC]">{c.extBody}</p></div>
      </section>
      <p className="pb-20 text-xs text-[#8D8DA5]">{c.note}</p>
    </SiteShell>
  );
}
