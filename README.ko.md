<p align="center">
  <img src="docs/icon.png" width="128" height="128" alt="Tarjuman 아이콘">
</p>

<h1 align="center">Tarjuman · ترجمان</h1>

<p align="center">
  모든 언어를 하나의 단축키로.<br>
  Mac, Windows, Linux, Android, iPhone, iPad에서 실시간 이중 언어 자막, 회의 기록, 화자별 회의록, 동시통역.
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.ar.md">العربية</a>
</p>

> [!IMPORTANT]
> Tarjuman은 초기 개발 중이며 [Cicada](https://github.com/wquguru/cicada)에서 이름을 바꾼 프로젝트입니다. 현재 검증된 기준은 Linux/Fedora입니다. macOS, Windows, Android, iOS 소스는 있지만 새 이름으로 빌드하고 검증하지는 않았습니다. 아직 Tarjuman 바이너리 배포는 없습니다.

## 기능

Tarjuman은 컴퓨터에서 재생되는 소리나 회의실 사람들의 말을 듣고 다음을 만듭니다.

- 언어를 자동으로 감지하는 실시간 이중 언어 자막
- 화자를 구분한 이중 언어 기록
- 구조화된 회의록, 결론, 할 일, 용어집
- 회의 상대가 바로 듣는 번역 음성

Apple silicon Mac은 기기 안에서 음성을 인식합니다. Intel Mac, Windows, Linux, Android는 설정한 클라우드 AI 서비스를 사용합니다. 어느 경로인지 UI에 분명히 표시해야 합니다.

## Fedora 설치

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

GNOME Wayland에서는 트레이 아이콘과 전역 단축키에 XWayland가 필요합니다. 자세한 내용은 [docs/development/FEDORA.md](docs/development/FEDORA.md)를 참고하세요.

## 언어

현재 영어, 중국어 간체와 번체, 일본어, 한국어, 스페인어, 프랑스어, 독일어, 포르투갈어를 지원합니다. 플랫폼마다 목록이 조금씩 다릅니다. 아랍어는 다음 로드맵의 핵심이지만, 인식, 번역, 오른쪽에서 왼쪽 레이아웃, 음성까지 실제 검증을 통과하기 전에는 지원한다고 말하지 않습니다.

## 구조

macOS 앱이 참조 구현이고 다른 플랫폼은 같은 프롬프트, 회의 기록 형식, 동작을 따릅니다.

- macOS: Swift 6, SwiftUI + AppKit, Core Audio, `SpeechAnalyzer`, Apple 번역, Core ML 화자 인식
- Windows: .NET 10, WPF, WASAPI, NuGet 의존성 없음
- Linux: Python 3, PyGObject/GTK 3, `libpulse-simple`, GStreamer, AppIndicator
- Android: Kotlin, 포그라운드 서비스, 재생 캡처와 마이크
- iOS: SwiftUI, 브로드캐스트 확장, Live Activity, 기기 내 음성 인식
- 서버: Cloudflare Worker, D1, R2

자세한 내용은 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)를 참고하세요.

## 개발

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

## 개인정보

- API 키와 공유 토큰은 소유자만 읽을 수 있는 파일에만 저장하고 설정, 로그, 내보내기에는 넣지 않습니다.
- 기기 내 인식과 클라우드 인식을 분명히 구분합니다. 클라우드 인식은 설정한 서비스로 오디오를 보냅니다.
- 회의 기록과 녹음은 사용자가 직접 공유하거나 내보내지 않는 한 기기에 남습니다.
- Mac 회의록 창은 포커스를 빼앗지 않으며, 공유 시 표시를 켜지 않으면 화면 캡처에 나오지 않습니다.
- BlackHole 드라이버는 함께 배포하지 않고 공식 주소에서 내려받아 고정 SHA-256으로 검증합니다.

## 라이선스와 출처

Tarjuman은 [Apache-2.0](LICENSE)이며 wquguru와 기여자의 [Cicada](https://github.com/wquguru/cicada)에서 파생되었습니다. 업스트림 저작권 표시는 소스에 남아 있습니다. 자세한 내용은 [ATTRIBUTION.md](ATTRIBUTION.md)를 참고하세요.
