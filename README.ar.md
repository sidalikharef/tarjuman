<div dir="rtl" align="right">

<p align="center">
  <img src="docs/icon.png" width="128" height="128" alt="شعار ترجمان">
</p>

<h1 align="center">ترجمان · Tarjuman</h1>

<p align="center">
  كل اللغات، باختصار واحد.<br>
  ترجمة فورية، ونصوص اجتماعات ثنائية اللغة، وملاحظات تتعرّف على المتحدثين، وترجمة صوتية للغرفة على Mac وWindows وLinux وAndroid وiPhone وiPad.
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.ar.md">العربية</a>
</p>

> [!IMPORTANT]
> ترجمان في مرحلة تطوير مبكرة، وهو نسخة أعيدت تسميتها من [Cicada](https://github.com/wquguru/cicada). البيئة التي تم التحقق منها حتى الآن هي Linux/Fedora. شيفرة macOS وWindows وAndroid وiOS موجودة، لكنها لم تُبنَ ولم تُختبر بعد بالاسم الجديد. لا توجد حزم تنزيل لترجمان بعد.

## ما الذي يفعله

يستمع ترجمان إلى صوت الحاسوب أو إلى من يتحدث في الغرفة، ثم ينتج:

- ترجمة فورية ثنائية اللغة مع اكتشاف تلقائي للغة؛
- نصًا ثنائي اللغة مع فصل المتحدثين؛
- ملاحظات اجتماع منظمة، ونتائج، ومهام، ومعجم مصطلحات؛
- صوتًا مترجمًا يسمعه الطرف الآخر داخل الاجتماع.

على أجهزة Mac بشرائح Apple يتم التعرف على الكلام داخل الجهاز. وعلى Intel Mac وWindows وLinux وAndroid يستخدم التعرف خدمة ذكاء اصطناعي سحابية مُعدّة. يجب أن توضح الواجهة دائمًا أي مسار يعمل.

## التثبيت على Fedora

```bash
sudo dnf install -y \
  python3 python3-gobject gtk3 libayatana-appindicator-gtk3 \
  pulseaudio-libs pipewire wireplumber pulseaudio-utils \
  gstreamer1-plugins-base gstreamer1-plugins-good \
  gstreamer1-plugins-bad-free gstreamer1-plugins-ugly-free \
  ffmpeg-free gcc make rsync

git clone https://github.com/sidalikharef/tarjuman.git
cd tarjuman/linux
scripts/test.sh
scripts/build.sh
tar -xzf build/cicada-linux-*.tar.gz
cd cicada-linux
sh install.sh
~/.local/bin/cicada
```

على GNOME Wayland تحتاج أيقونة الشريط والاختصارات العامة إلى XWayland. راجع [docs/development/FEDORA.md](docs/development/FEDORA.md).

## اللغات

تشمل جداول اللغات الحالية الإنجليزية والصينية المبسطة والتقليدية واليابانية والكورية والإسبانية والفرنسية والألمانية والبرتغالية، وتختلف القائمة قليلًا بين المنصات. العربية هي الأولوية التالية، لكنها ليست مدعومة بعد: لم يكتمل التعرف والترجمة وتخطيط الكتابة من اليمين إلى اليسار والأصوات، ولا يجوز الادعاء بدعمها قبل اجتياز اختبارات صوت حقيقية.

## البنية

تطبيق macOS هو المرجع، والمنصات الأخرى تتبع نفس التعليمات وصيغة تسجيل الاجتماعات والسلوك.

- macOS: Swift 6 وSwiftUI + AppKit وCore Audio و`SpeechAnalyzer` وترجمة Apple وبصمات صوتية Core ML.
- Windows: ‏.NET 10 وWPF وWASAPI بلا حزم NuGet.
- Linux: ‏Python 3 وPyGObject/GTK 3 و`libpulse-simple` وGStreamer وAppIndicator.
- Android: ‏Kotlin وخدمة في المقدمة والتقاط تشغيل الوسائط والميكروفون.
- iOS: ‏SwiftUI وامتداد البث وLive Activity والتعرف على الكلام داخل الجهاز.
- الخادم: ‏Cloudflare Worker وD1 وR2.

اقرأ [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) للتفاصيل.

## التطوير

```bash
scripts/test.sh
python3 scripts/lint.py
```

Linux:

```bash
cd linux
scripts/test.sh
scripts/build.sh
scripts/smoke.sh
```

## الخصوصية

- مفاتيح API ورموز المشاركة تُحفظ فقط في ملفات يقرأها المالك، ولا تدخل الإعدادات أو السجلات أو الصادرات.
- يُفصل بوضوح بين التعرف داخل الجهاز والتعرف السحابي. التعرف السحابي يرسل الصوت إلى الخدمة المُعدّة.
- تبقى تسجيلات الاجتماعات والصوت على الجهاز ما لم يشاركها المستخدم أو يصدرها بنفسه.
- نافذة الملاحظات على Mac لا تسرق التركيز، ولا تظهر في تسجيل الشاشة ما لم يفعّل المستخدم خيار الظهور أثناء المشاركة.
- لا يُضمَّن مشغّل BlackHole، بل يُنزّل من موقعه الرسمي ويُتحقق من SHA-256 المثبّت.

## الترخيص والنسبة

ترجمان مرخّص تحت [Apache-2.0](LICENSE)، ومشتق من [Cicada](https://github.com/wquguru/cicada) لمؤلفه wquguru والمساهمين. تبقى إشعارات حقوق النشر الأصلية في الشيفرة. راجع [ATTRIBUTION.md](ATTRIBUTION.md).

</div>
