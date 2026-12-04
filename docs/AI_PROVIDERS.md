# AI Providers

This document compares current and candidate AI providers for Tarjuman. No new provider integration or large model download is performed in this phase.

## Current integration

| Capability | Current path | Notes |
|---|---|---|
| Speech recognition (Linux) | Ling audio chat (`hear` model) | Requires API key; audio leaves device. |
| Speech recognition (Mac/iOS) | On-device Speech frameworks where available; cloud fallback/provider paths vary by platform | Must not claim on-device support on unsupported hardware/paths. |
| Translation | Google Translate endpoint for draft/fallback; Ling/provider chat for sentence/fix | Google path has no user key but is external/rate-limited. |
| Meeting notes/summary | Ling/OpenAI-compatible chat model | Requires configured provider/key. |
| Speech synthesis | Provider TTS (Ling/Ming, Gemini voices via compatible providers) and/or platform voices | Never speak untranslated text. |

## Evaluation matrix

| Option | Arabic recognition | Algerian Darija | Translation quality | Real-time latency | CPU/GPU | Model size | License/redistribution | Offline | Cost | Privacy |
|---|---|---|---|---|---|---|---|---|---|---|
| Ling (current) | Good candidate for MSA; validate dialects | Unknown; needs eval | Good for supported pairs; validate ar/it | Network-dependent, usually usable | Server-side | N/A | Commercial API terms | No | Paid API key | Audio/text sent to provider |
| OpenRouter (current) | Model-dependent | Model-dependent | Model-dependent | Network-dependent | Server-side | N/A | Provider/model terms | No | Paid per model | Sent to selected provider |
| ZenMux (current) | Model-dependent | Model-dependent | Model-dependent | Network-dependent | Server-side | N/A | Provider/model terms | No | Paid per model | Sent to selected provider |
| OpenAI-compatible/custom | Model-dependent | Model-dependent | Model-dependent | Network/local dependent | Server or local | Varies | Varies | Possible if local | Varies | Local possible; remote sends data |
| Whisper / faster-whisper (local) | Strong MSA baseline; dialect varies by model | Weak/unknown; needs fine-tuned model/eval | N/A (ASR only) | Medium; depends on GPU/CPU/model | CPU possible, GPU preferred for real-time | ~75MB tiny to ~3GB large | MIT (Whisper) / MIT (faster-whisper) | Yes | Hardware/electricity only | Best (local) |
| Local multilingual MT (e.g. NLLB/M2M100/Opus-MT class) | Varies; ar/en/fr/it/zh possible in some models | Poor unless adapted | Varies; often below top cloud LLMs | Medium/high locally | CPU/GPU; GPU preferred | 300MB to several GB | Model-specific (check before shipping) | Yes | Hardware only | Best (local) |
| Local Arabic TTS (e.g. MMS/VITS-class, Piper voices where available) | N/A | N/A | N/A | Low/medium | CPU possible | 50MB-1GB | Model-specific | Yes | Hardware only | Best (local) |
| Cloud STT/MT/TTS APIs | Usually strong for MSA | Usually weak unless specialized | Usually strong major languages | Low/medium | Server-side | N/A | Commercial terms | No | Usage-based | Data leaves device |

## Arabic / Darija notes

- Arabic (`ar`) must be treated as MSA-first. Dialects (Egyptian, Gulf, Levantine, Algerian Darija) need separate evaluation.
- Algerian Darija should be exposed only as an explicit experimental label (e.g. `ar-DZ`/Darija) after evaluation; never implied by generic Arabic support.
- RTL rendering, Arabic shaping, punctuation, and mixed-script bidi must pass before exposing Arabic in UI.

## Selection criteria

1. Correctness: Arabic/English/French/Italian/Mandarin bidirectional translation and usable Arabic STT/TTS.
2. Privacy: prefer local/on-device when quality/latency allow; explicit consent before cloud upload.
3. Latency: live captions need low end-to-end delay; notes can be slower.
4. Cost: default path must work without unexpected paid usage; paid keys clearly labeled.
5. Portability: Fedora/Linux first; no mandatory proprietary runtime.
6. Licensing: only redistributable models/assets in releases.

## Recommendation (Phase 2)

- Keep Ling/OpenAI-compatible provider support as configurable cloud path.
- Prototype local faster-whisper for ASR evaluation on Fedora (small/medium models) behind a dev flag.
- Evaluate local MT/TTS separately; do not make default until Arabic/Italian quality passes.
- Keep Google fallback configurable and disable gracefully when unavailable.
