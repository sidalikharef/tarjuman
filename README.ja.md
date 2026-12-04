<p align="center">
  <img src="docs/icon.png" width="128" height="128" alt="Tarjuman のアイコン">
</p>

<h1 align="center">Tarjuman · ترجمان</h1>

<p align="center">
  すべての言語を、ひとつのショートカットで。<br>
  Mac・Windows・Linux・Android・iPhone・iPad のリアルタイム二か国語字幕、会議記録、話者付きメモ、同時通訳。
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.ar.md">العربية</a>
</p>

> [!IMPORTANT]
> Tarjuman は初期開発中で、[Cicada](https://github.com/wquguru/cicada) を改名したものです。現在検証済みの基準は Linux/Fedora です。macOS、Windows、Android、iOS のソースはありますが、新しい名前でのビルドと検証はまだです。Tarjuman のバイナリ配布はまだありません。

## できること

Tarjuman はパソコンで再生される音声、または部屋の人の声を聞いて、次のものを生成します。

- 言語を自動判定するリアルタイム二か国語字幕
- 話者を分けた二か国語の書き起こし
- 構造化された議事メモ、結論、ToDo、用語集
- 会議の相手に直接届く翻訳音声

Apple シリコンの Mac では音声認識が端末内で動きます。Intel Mac、Windows、Linux、Android では設定したクラウド AI サービスを使います。どちらの経路かは UI に明示します。

## Fedora へのインストール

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

GNOME Wayland ではトレイアイコンとグローバルショートカットに XWayland が必要です。詳細は [docs/development/FEDORA.md](docs/development/FEDORA.md) を参照してください。

## 言語

現在の対応言語は英語、簡体字中国語、繁体字中国語、日本語、韓国語、スペイン語、フランス語、ドイツ語、ポルトガル語です。プラットフォームによって多少異なります。アラビア語はロードマップの次の重点ですが、認識、翻訳、右から左のレイアウト、音声の実機検証が済むまでは対応を名乗りません。

## アーキテクチャ

macOS 版が参照実装で、他のプラットフォームはそのプロンプト、会議記録形式、動作に従います。

- macOS: Swift 6、SwiftUI + AppKit、Core Audio、`SpeechAnalyzer`、Apple 翻訳、Core ML 声紋
- Windows: .NET 10、WPF、WASAPI、NuGet 依存なし
- Linux: Python 3、PyGObject/GTK 3、`libpulse-simple`、GStreamer、AppIndicator
- Android: Kotlin、フォアグラウンドサービス、再生キャプチャとマイク
- iOS: SwiftUI、ブロードキャスト拡張、Live Activity、端末内音声認識
- サーバー: Cloudflare Worker、D1、R2

詳しくは [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) を参照してください。

## 開発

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

## プライバシー

- API キーと共有トークンは所有者だけが読めるファイルに保存し、設定、ログ、エクスポートには入れません。
- 端末内認識とクラウド認識を明確に区別します。クラウド認識では音声を設定したサービスへ送ります。
- 会議記録と録音は、ユーザーが共有またはエクスポートしない限り端末に残ります。
- Mac のメモウィンドウはフォーカスを取りません。共有時に表示する設定をオンにしない限り、画面収録に映りません。
- BlackHole ドライバーは同梱せず、公式 URL からダウンロードして固定 SHA-256 を検証します。

## ライセンスと出典

Tarjuman は [Apache-2.0](LICENSE) で、wquguru と貢献者の [Cicada](https://github.com/wquguru/cicada) から派生しています。上流の著作権表示はソースに残しています。詳しくは [ATTRIBUTION.md](ATTRIBUTION.md) を参照してください。
