from __future__ import annotations

import json
import os
import sys
import traceback


def _log(msg):
    print(json.dumps({"type": "log", "msg": msg}), flush=True)


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "stt":
        run_stt()
    elif cmd == "translate":
        run_translate()
    elif cmd == "ping":
        print(json.dumps({"ok": True}))
    else:
        print(json.dumps({"ok": False, "error": "unknown command"}))
        sys.exit(2)


def run_stt():
    req = json.loads(sys.argv[2])
    from faster_whisper import WhisperModel
    model_path = req["model"]
    device = req.get("device", "cpu")
    compute = req.get("compute", "int8")
    audio = req["audio"]
    language = req.get("language")
    def _run(dev, comp):
        model = WhisperModel(model_path, device=dev, compute_type=comp)
        kwargs = dict(vad_filter=True, beam_size=1, condition_on_previous_text=False)
        if language and language != "auto":
            kwargs["language"] = language.split("-")[0]
        segments, info = model.transcribe(audio, **kwargs)
        out = []
        parts = []
        for seg in segments:
            text = (seg.text or "").strip()
            if not text:
                continue
            parts.append(text)
            out.append({"start": seg.start, "end": seg.end, "text": text})
        lang = getattr(info, "language", None) or (language or "en")
        return {"ok": True, "lang": lang, "text": " ".join(parts).strip(), "segments": out}
    try:
        result = _run(device, compute)
    except Exception:
        result = _run("cpu", "int8")
    print(json.dumps(result))


def run_translate():
    req = json.loads(sys.argv[2])
    model_path = req["model"]
    text = req["text"]
    device = req.get("device", "cpu")
    # CT2 format
    if os.path.isfile(os.path.join(model_path, "model.bin")) and (os.path.isfile(os.path.join(model_path, "shared_vocabulary.json")) or os.path.isfile(os.path.join(model_path, "shared_vocabulary.txt"))):
        import ctranslate2, sentencepiece
        sp = sentencepiece.SentencePieceProcessor()
        sp_path = os.path.join(model_path, "source.spm")
        if not os.path.isfile(sp_path):
            for name in ("sentencepiece.model", "spm.model", "source.model"):
                cand = os.path.join(model_path, name)
                if os.path.isfile(cand):
                    sp_path = cand
                    break
        sp.load(sp_path)
        tgt = None
        tgt_path = os.path.join(model_path, "target.spm")
        if os.path.isfile(tgt_path):
            tgt = sentencepiece.SentencePieceProcessor(); tgt.load(tgt_path)
        model = ctranslate2.Translator(model_path, device=device)
        tokens = sp.encode(text, out_type=str)
        result = model.translate_batch([tokens], beam_size=2, max_decoding_length=256)
        hypo = result[0].hypotheses[0]
        out = (tgt or sp).decode(hypo) if isinstance(hypo, list) else str(hypo).strip()
        print(json.dumps({"ok": True, "text": out.strip()}))
        return
    # Marian/HF format
    from transformers import MarianMTModel, MarianTokenizer
    tok = MarianTokenizer.from_pretrained(model_path, local_files_only=True)
    model = MarianMTModel.from_pretrained(model_path, local_files_only=True)
    dev = device
    if dev == "cuda":
        try:
            import torch
            if not torch.cuda.is_available():
                dev = "cpu"
        except Exception:
            dev = "cpu"
    model = model.to(dev)
    batch = tok([text], return_tensors="pt", padding=True, truncation=True, max_length=512)
    batch = {k: v.to(dev) for k, v in batch.items()}
    gen = model.generate(**batch, max_new_tokens=256, num_beams=2)
    out = tok.batch_decode(gen, skip_special_tokens=True)[0].strip()
    print(json.dumps({"ok": True, "text": out}))


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        traceback.print_exc()
        print(json.dumps({"ok": False, "error": str(e), "type": type(e).__name__}))
        sys.exit(1)
