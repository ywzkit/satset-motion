import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IconPlayerPlayFilled, IconPlayerPauseFilled } from "@tabler/icons-react";
import { useProject, type Narasi, type Scene } from "@/features/project/store";
import { collectSfx, startPreview } from "@/lib/sfx";
import { compileAll, renderAt } from "@/lib/render";

interface Props { scenes: Scene[]; bg: Narasi["background"] | null; audioUrl: string | null }

/** Pemutar preview 720x1280: menjalankan kode tiap scene sesuai waktu audio. */
export default function Player({ scenes, bg, audioUrl }: Props) {
  const cv = useRef<HTMLCanvasElement>(null);
  const au = useRef<HTMLAudioElement>(null);
  const clock = useRef({ start: 0, base: 0 });
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const sfxVol = useProject((s) => s.sfxVol);
  const stopSfx = useRef<(() => void) | null>(null);
  const calls = useMemo(() => collectSfx(scenes), [scenes]);
  useEffect(() => () => stopSfx.current?.(), []);
  const total = scenes.reduce((a, s) => a + s.duration, 0);
  const fns = useMemo(() => compileAll(scenes), [scenes]);

  const draw = useCallback((T: number) => {
    const ctx = cv.current?.getContext("2d");
    if (ctx) renderAt(ctx, scenes, fns, bg, T);
  }, [scenes, fns, bg]);

  useEffect(() => {
    if (!playing) { draw(time); return; }
    let raf = 0;
    const loop = () => {
      const T = audioUrl && au.current ? au.current.currentTime : clock.current.base + (performance.now() - clock.current.start) / 1000;
      if (T >= total) { stopSfx.current?.(); setPlaying(false); au.current?.pause(); return; }
      setTime(T); draw(T); raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, draw, total, audioUrl, time]);

  const toggle = () => {
    if (playing) { au.current?.pause(); stopSfx.current?.(); setPlaying(false); return; }
    const from = time >= total - 0.05 ? 0 : time;
    clock.current = { start: performance.now(), base: from };
    if (au.current && audioUrl) { au.current.currentTime = from; void au.current.play(); }
    stopSfx.current?.(); stopSfx.current = sfxVol ? startPreview(calls, from, sfxVol / 100) : null;
    setTime(from); setPlaying(true);
  };
  const seek = (v: number) => { if (playing) { stopSfx.current?.(); stopSfx.current = sfxVol ? startPreview(calls, v, sfxVol / 100) : null; } setTime(v); if (au.current) au.current.currentTime = v; clock.current = { start: performance.now(), base: v }; };
  const fmt = (x: number) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, "0")}`;

  return (
    <div className="mx-auto w-full max-w-[300px]">
      <canvas ref={cv} width={720} height={1280} className="aspect-[9/16] w-full rounded-2xl border-4 border-white bg-slate-200 shadow-lg dark:border-slate-700" />
      {audioUrl && <audio ref={au} src={audioUrl} preload="auto" />}
      <div className="mt-2 flex items-center gap-2">
        <button onClick={toggle} disabled={!scenes.length} aria-label={playing ? "Jeda" : "Putar"} className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-500 text-white disabled:opacity-40">
          {playing ? <IconPlayerPauseFilled size={16} /> : <IconPlayerPlayFilled size={16} />}
        </button>
        <input type="range" min={0} max={total || 1} step={0.05} value={time} onChange={(e) => seek(+e.target.value)} className="flex-1 accent-orange-500" aria-label="Posisi video" />
        <span className="w-20 text-right text-xs tabular-nums text-slate-500">{fmt(time)} / {fmt(total)}</span>
      </div>
    </div>
  );
}
