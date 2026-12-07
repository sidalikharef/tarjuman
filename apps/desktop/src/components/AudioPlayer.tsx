import { useEffect, useRef, useState } from "react";
import WaveSurfer from "wavesurfer.js";
import { Button } from "@tarjuman/ui";

type Props = {
  src?: string | null;
  onTime?: (seconds: number) => void;
  seekTo?: number | null;
  labels?: { noAudio: string; play: string; pause: string; loading: string };
};

function fmt(s: number) {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
}

export function AudioPlayer({ src, onTime, seekTo, labels }: Props) {
  const box = useRef<HTMLDivElement | null>(null);
  const ws = useRef<WaveSurfer | null>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);

  useEffect(() => {
    if (!box.current || !src) return;
    setReady(false);
    setPlaying(false);
    setTime(0);
    setDur(0);
    const w = WaveSurfer.create({
      container: box.current,
      height: 56,
      waveColor: "#6B6C84",
      progressColor: "#8B5CF6",
      cursorColor: "#A78BFA",
      barWidth: 2,
      barGap: 2,
      barRadius: 2,
      normalize: true,
      url: src,
    });
    ws.current = w;
    w.on("ready", () => { setReady(true); setDur(w.getDuration()); });
    w.on("timeupdate", (t: number) => { setTime(t); onTime?.(t); });
    w.on("play", () => setPlaying(true));
    w.on("pause", () => setPlaying(false));
    w.on("finish", () => setPlaying(false));
    w.on("interaction", (t: number) => { setTime(t); onTime?.(t); });
    return () => { w.destroy(); ws.current = null; };
  }, [src]);

  useEffect(() => {
    if (seekTo == null || !ws.current || !ready || !dur) return;
    ws.current.seekTo(Math.min(1, Math.max(0, seekTo / dur)));
  }, [seekTo, ready, dur]);

  const l = labels ?? { noAudio: "No audio recording available.", play: "Play", pause: "Pause", loading: "Loading waveform..." };
  if (!src) return <div className="text-xs text-muted-foreground">{l.noAudio}</div>;
  return (
    <div className="rounded-xl border bg-card/60 p-3">
      <div ref={box} className="w-full" />
      <div className="mt-2 flex items-center gap-3">
        <Button size="sm" variant="secondary" onClick={() => ws.current?.playPause()} disabled={!ready}>
          {playing ? l.pause : l.play}
        </Button>
        <div className="text-xs text-muted-foreground font-mono" dir="ltr">{fmt(time)} / {fmt(dur)}</div>
        {!ready ? <div className="text-xs text-muted-foreground">{l.loading}</div> : null}
      </div>
    </div>
  );
}
