<p align="center">
  <img src="docs/icon.png" width="128" height="128" alt="Tarjuman 图标">
</p>

<h1 align="center">Tarjuman · ترجمان</h1>

<p align="center">
  每一种语言，一个快捷键。<br>
  Mac、Windows、Linux、Android、iPhone 和 iPad 上的实时双语字幕、会议记录、说话人纪要与同声传译。
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.ar.md">العربية</a>
</p>

> [!IMPORTANT]
> Tarjuman 仍在早期开发中，基于 [Cicada](https://github.com/wquguru/cicada) 改名而来。Linux/Fedora 是目前验证过的基线；macOS、Windows、Android 和 iOS 的源码都在，但还没有在新名字下完成构建和验证。现在没有 Tarjuman 的安装包发布。

## 功能

Tarjuman 听电脑播放的声音，或听屋里的人说话，然后给出：

- 自动识别语言的实时双语字幕；
- 带说话人区分的双语文字记录；
- 结构化会议纪要、结论、待办和术语表；
- 对方能在会议里直接听到的译文语音。

Apple 芯片的 Mac 在本机识别。Intel Mac、Windows、Linux 和 Android 使用配置好的云端 AI 服务。界面上会说明当前走的是哪条路。

## Fedora 安装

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

GNOME Wayland 下需要 XWayland 才能显示顶栏图标和使用全局快捷键。完整说明见 [docs/development/FEDORA.md](docs/development/FEDORA.md)。

## 语言

目前支持英语、简体中文、繁体中文、日语、韩语、西班牙语、法语、德语和葡萄牙语，不同平台的列表略有差别。阿拉伯语是下一步的重点，但还没有完成识别、翻译、从右到左排版和语音的真实验证，所以现在不宣传阿拉伯语支持。

## 架构

macOS 版是参考实现，其他平台跟随它的提示词、会议记录格式和行为。

- macOS：Swift 6、SwiftUI + AppKit、Core Audio、`SpeechAnalyzer`、Apple 翻译、Core ML 声纹。
- Windows：.NET 10、WPF、WASAPI，无 NuGet 依赖。
- Linux：Python 3、PyGObject/GTK 3、`libpulse-simple`、GStreamer、AppIndicator。
- Android：Kotlin、前台服务、播放捕获与麦克风。
- iOS：SwiftUI、广播扩展、实时活动、本机语音识别。
- 服务端：Cloudflare Worker、D1、R2。

完整说明见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)。

## 开发

```bash
scripts/test.sh
python3 scripts/lint.py
```

Linux：

```bash
cd linux
scripts/test.sh
scripts/build.sh
scripts/smoke.sh
```

## 隐私

- API key 和分享令牌只放在当前用户可读的文件里，不进偏好设置、日志或导出。
- 本机识别和云端识别会明确区分；云端识别会把音频发给配置的服务。
- 会议记录和录音留在设备上，除非用户主动分享或导出。
- Mac 的纪要窗不抢焦点；用户没有打开“共享屏幕时让对方看到”时，不会出现在截屏和录屏里。
- BlackHole 驱动不随安装包分发，只从官方地址下载并校验固定 SHA-256。

## 许可证与来源

Tarjuman 使用 [Apache-2.0](LICENSE)，源自 wquguru 和贡献者的 [Cicada](https://github.com/wquguru/cicada)。上游版权声明保留在源码中，详见 [ATTRIBUTION.md](ATTRIBUTION.md)。
