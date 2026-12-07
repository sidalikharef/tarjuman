import { SiteShell, PageHeader } from "../../components/site-shell";
import { normalizeLocale, type Locale } from "@tarjuman/i18n";

const copy = {en:{eyebrow:`Mobile application`,title:`Tarjuman on the go`,body:`A mobile companion for capturing meetings and reviewing records away from desktop.`,cards:[{title:`Record meetings`,body:`Clear controls with consent-aware actions.`},{title:`Review records`,body:`Open details, transcript segments, and notes.`},{title:`Language controls`,body:`Interface language independent from recognition/translation.`},{title:`Coming soon`,body:`Store availability after verified builds.`}]},fr:{eyebrow:`Application mobile`,title:`Tarjuman en mobilité`,body:`Un compagnon mobile pour capturer et relire les réunions.`,cards:[{title:`Enregistrer`,body:`Contrôles clairs avec consentement.`},{title:`Consulter`,body:`Détails, segments et notes.`},{title:`Contrôles de langue`,body:`Interface indépendante de reconnaissance/traduction.`},{title:`Bientôt disponible`,body:`Disponibilité stores après builds vérifiés.`}]},ar:{eyebrow:`تطبيق الجوال`,title:`Tarjuman أثناء التنقل`,body:`رفيق جوال لالتقاط الاجتماعات ومراجعة السجلات.`,cards:[{title:`تسجيل الاجتماعات`,body:`ضوابط واضحة مع إجراءات موافقة.`},{title:`مراجعة السجلات`,body:`افتح التفاصيل والمقاطع والملاحظات.`},{title:`ضوابط اللغة`,body:`لغة الواجهة منفصلة عن التعرف/الترجمة.`},{title:`قريبًا`,body:`توفر المتاجر بعد بناءات مُتحقق منها.`}]},it:{eyebrow:`Applicazione mobile`,title:`Tarjuman in movimento`,body:`Compagno mobile per catturare e rivedere riunioni.`,cards:[{title:`Registra riunioni`,body:`Controlli chiari con consenso.`},{title:`Rivedi record`,body:`Dettagli, segmenti e note.`},{title:`Controlli lingua`,body:`Interfaccia indipendente da riconoscimento/traduzione.`},{title:`Prossimamente`,body:`Disponibilità store dopo build verificate.`}]},"zh-CN":{eyebrow:`移动应用`,title:`随时随地使用 Tarjuman`,body:`用于采集会议和回顾记录的移动端伴侣。`,cards:[{title:`录制会议`,body:`清晰控件与知情同意操作。`},{title:`查看记录`,body:`打开详情、转写片段和笔记。`},{title:`语言控制`,body:`界面语言独立于识别/翻译。`},{title:`即将推出`,body:`验证构建后上架应用商店。`}]}} as const;

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const c = copy[locale];
  return (
    <SiteShell locale={locale}>
      <PageHeader eyebrow={c.eyebrow} title={c.title} description={c.body} />
      <section className="py-14 grid gap-6 md:grid-cols-2">
        {c.cards.map((card) => (
          <div key={card.title} className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 p-6">
            <h2 className="font-semibold text-lg">{card.title}</h2>
            <p className="mt-2 text-sm leading-6 text-[#B8B8CC]">{card.body}</p>
          </div>
        ))}
      </section>
    </SiteShell>
  );
}
