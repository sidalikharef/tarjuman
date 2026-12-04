# Fedora development

Verified baseline: Fedora 45, GNOME/Wayland, PipeWire, WirePlumber.

## Install dependencies

```bash
sudo dnf install -y \
  git tar gzip rsync python3 python3-gobject gtk3 \
  libayatana-appindicator-gtk3 pulseaudio-libs ffmpeg-free \
  gcc make
```

Optional (real desktop smoke/manual checks):

```bash
sudo dnf install -y xdotool ImageMagick wl-clipboard
```

## Run from source

```bash
cd linux
python3 -m cicada
```

Dev mode uses a separate home/log:

```bash
CICADA_DEV=1 python3 -m cicada --dev
```

Logs: `~/.local/state/cicada-dev/debug.log` (dev) or the normal Cicada state dir.

## Configure without a paid API key

The app starts without a paid API key. Local capture/UI/smoke paths still work.

For smoke tests use a fake key (expected invalid-key result):

```bash
cd linux
mkdir -p "$HOME/.cache/cicada-smoke"
printf 'sk-smoke-test-key' > "$HOME/.cache/cicada-smoke/ling-api-key"
```

Real transcription/translation/TTS requires a valid provider key configured in Settings.

## Run tests

```bash
cd linux
scripts/test.sh
```

## Build and smoke

```bash
cd linux
scripts/build.sh
scripts/smoke.sh
```

`scripts/smoke.sh` creates a temporary CICADA_HOME, feeds `sample.wav`, and verifies the app reaches a listening state.

## Debug microphone and system audio

Check PipeWire/Pulse devices:

```bash
pactl info
wpctl status
pactl list short sources
pactl list short sinks
```

Run the app with debug logging and inspect state:

```bash
cd linux
CICADA_DEV=1 python3 -m cicada --dev
tail -f ~/.local/state/cicada-dev/debug.log
```

Manual audio checks:

```bash
# record 5s from default source
ffmpeg -f pulse -i default -t 5 /tmp/cicada-mic-test.wav
# play test sound
ffplay -autoexit -nodisp /tmp/cicada-mic-test.wav
```

If system-audio capture is empty, verify PipeWire monitor sources (`pactl list short sources`) and select the expected source in app settings.
