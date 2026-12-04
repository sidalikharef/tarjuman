# Fedora development

The Linux app is a Python 3 + GTK 3 port. It runs natively on Fedora with PipeWire; no recompilation of the core app is needed. The only native component is the optional speaker-identification library.

## Verified baseline

Tested on Fedora 45 Workstation, GNOME 49 on Wayland, x86_64:

| Component | Version |
| --- | --- |
| Python | 3.15.2 |
| GTK | 3.24.52 |
| PyGObject | 3.58.1 |
| PipeWire | 1.6.12 |
| WirePlumber | 0.5.19 |
| PulseAudio client libraries | 17.0 |
| libayatana-appindicator | 0.6.0 |
| GStreamer | 1.28.9 |
| ffmpeg-free | 9.0.2 |

At this baseline:

- `linux/scripts/test.sh`: 360 tests passed.
- `linux/scripts/build.sh`: produced `linux/build/cicada-linux-1.11.0.tar.gz`.
- `linux/scripts/smoke.sh`: passed, including tray creation, system-audio capture and the notes window.
- Real transcription was not verified because no valid Ling key was available.

## Install build dependencies

```bash
sudo dnf install -y \
  python3 python3-gobject gtk3 libayatana-appindicator-gtk3 \
  pulseaudio-libs pipewire wireplumber pulseaudio-utils \
  gstreamer1-plugins-base gstreamer1-plugins-good \
  gstreamer1-plugins-bad-free gstreamer1-plugins-ugly-free \
  ffmpeg-free gcc make rsync
```

Headless smoke tests and CI also need:

```bash
sudo dnf install -y xorg-x11-server-Xvfb
```

GStreamer AAC support is optional but required for recording and playback. Check it before testing audio:

```bash
gst-inspect-1.0 avenc_aac
gst-inspect-1.0 avdec_aac
```

If both are missing, install `gstreamer1-libav` or another package that provides an AAC encoder/decoder. The app reports the result under the developer command `codecs`.

## Run tests

```bash
cd linux
scripts/test.sh
```

The unit tests use the shipped or locally built voiceprint library. A missing library skips the voiceprint test; set `CICADA_VOICE_LIB` to test a specific build:

```bash
CICADA_VOICE_LIB="$PWD/native/out/libcicada-voice-$(uname -m).so" scripts/test.sh
```

## Build the tarball

```bash
cd linux
scripts/build.sh
```

Output: `linux/build/cicada-linux-$(cat ../VERSION).tar.gz`.

The build:

- copies the Python app, localization and sample meeting;
- builds the native x86_64 voiceprint library if `gcc` is present;
- bundles the aarch64 library if one is already in `linux/native/out`;
- copies `site/icon.svg` and the desktop entry;
- records the shared `VERSION`.

The release build needs both `libcicada-voice-x86_64.so` and `libcicada-voice-aarch64.so`. Build the aarch64 library on an aarch64 host or in the Linux CI matrix.

## Install and run

```bash
tar -xzf linux/build/cicada-linux-*.tar.gz
cd cicada-linux
sh install.sh
~/.local/bin/cicada
```

Use the development build with separate settings and records:

```bash
~/.local/lib/cicada/bin/cicada --dev
```

Development paths:

- data: `~/.local/share/cicada-dev`
- settings: `~/.config/cicada-dev`
- log: `~/.local/state/cicada-dev/debug.log`

## Smoke test

A display is needed for the GTK windows. On a desktop, run:

```bash
cd linux
scripts/smoke.sh
```

On a headless machine:

```bash
Xvfb :99 -screen 0 1280x800x24 &
DISPLAY=:99 scripts/smoke.sh
```

The smoke test starts a PipeWire/PulseAudio null sink, plays the sample meeting into it and checks that the app hears the monitor. On Fedora, `pactl` talks to PipeWire through the PulseAudio compatibility layer. If no sound server is running, start one for the test session:

```bash
pulseaudio --start --exit-idle-time=-1
pactl load-module module-null-sink sink_name=speakers
pactl set-default-sink speakers
```

## Tray and Wayland

GNOME on Wayland does not expose a tray or global shortcuts to arbitrary GTK 3 apps. The Linux app therefore runs under XWayland when `DISPLAY` is set. Verify:

```bash
echo "$DISPLAY"   # normally :0
```

The AppIndicator loads through `libayatana-appindicator3`. If the tray is missing, check the library and the GNOME AppIndicator extension:

```bash
ldconfig -p | grep ayatana-appindicator
gsettings get org.gnome.shell enabled-extensions
```

## System audio

The app captures the default sink's monitor through PulseAudio compatibility. Confirm PipeWire is healthy:

```bash
pactl info
pactl list short sinks
wpctl status
```

To test without speakers, create a null sink and play the sample:

```bash
pactl load-module module-null-sink sink_name=tarjuman_test
pactl set-default-sink tarjuman_test
ffplay -nodisp -autoexit Resources/sample/sample.m4a
```

The app must select the monitor of `tarjuman_test`. Remove the test sink afterwards:

```bash
pactl unload-module module-null-sink
```

## Real AI checks

Create a key in the app or write it to the owner-readable key file. Never commit keys.

```bash
strace -f -e openat ~/.local/lib/cicada/bin/cicada --dev 2>&1 | grep -i key
```

For a quick end-to-end check without a microphone, use `tools/lsctl` / `scripts/cicadactl`:

```bash
scripts/cicadactl start
scripts/cicadactl sample
scripts/cicadactl state
scripts/cicadactl stop
```

Then read `~/.local/state/cicada-dev/debug.log`.

## Known Fedora notes

- `pulseaudio-libs` provides `libpulse-simple.so.0`; the full PulseAudio daemon is not required when PipeWire is running.
- `python3-gobject` and `gtk3` are enough for the UI; no Python virtualenv or pip package is used.
- `ffmpeg-free` converts the sample meeting to WAV during the build. Without it the tarball has no sample audio.
- `rsync` is used by `linux/scripts/build.sh`.
- Fedora's default GNOME session needs XWayland for the tray and global shortcut behaviour.
- The speaker-identification library is optional; without it recording and translation still work, but speaker grouping is unavailable.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `No module named gi` | Install `python3-gobject` and `gtk3`; run with `/usr/bin/python3`. |
| No tray icon | Install `libayatana-appindicator-gtk3`, enable the GNOME AppIndicator extension, confirm `DISPLAY` is set. |
| No system audio | `pactl info`, default sink monitor, PipeWire/WirePlumber services. |
| Recording stays disabled | `gst-inspect-1.0 avenc_aac`; install an AAC encoder. |
| Playback is silent | `gst-inspect-1.0 avdec_aac`; install an AAC decoder. |
| `invalidKey` | The Ling key is missing, wrong or has no credit. |
| `scripts/build.sh` lacks the sample | Install `ffmpeg-free`. |
| Smoke test cannot open a window | Use a desktop session or `Xvfb` with `DISPLAY` set. |
