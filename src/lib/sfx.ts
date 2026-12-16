import type { Scene } from "@/features/project/store";
import { compile, makeS, type SfxCall } from "@/lib/runtime";

type L = ["t" | "n", string, number, number, number, number, number?];
const T = (o: string, f0: number, f1: number, d: number, v: number): L => ["t", o, f0, f1, d, v];
const N = (f: string, f0: number, f1: number, d: number, v: number, q = 1): L => ["n", f, f0, f1, d, v, q];
const DING = [T("sine", 1320, 1320, 0.8, 0.35), T("sine", 1980, 1980, 0.5, 0.15)];

/** Efek sintetis dari kode (pengganti rekaman asli, bisa diganti sample pack nanti). */
const GROUPS: Record<string, L[]> = {
  "pop tap": [T("sine", 400, 900, 0.08, 0.5)],
  "boing bubble": [T("sine", 150, 500, 0.3, 0.5)],
  "tick click snap ketuk ketik type tock jam korek kamera shutter": [N("bandpass", 2500, 2500, 0.03, 0.5, 2)],
  "thud step langkah lari pintu pintu_buka": [T("sine", 120, 40, 0.2, 0.8), N("lowpass", 400, 200, 0.1, 0.4)],
  "boom impact pukul stamp ledakan": [T("sine", 90, 30, 0.6, 0.9), N("lowpass", 600, 100, 0.5, 0.6)],
  kick: [T("sine", 150, 45, 0.2, 0.9)],
  braam: [T("sawtooth", 55, 35, 1.2, 0.4), N("lowpass", 200, 100, 1, 0.3)],
  "swish whoosh swipe whip": [N("bandpass", 400, 3000, 0.4, 0.45)],
  "rise rocket": [T("sawtooth", 200, 1200, 0.9, 0.18), N("highpass", 500, 4000, 0.9, 0.15)],
  "ding notify notif bel correct": DING,
  "tada magic sparkle": [T("sine", 1500, 3500, 0.5, 0.2), ...DING],
  "coin koin cash kasir": [T("square", 988, 988, 0.05, 0.2), T("square", 1319, 1319, 0.4, 0.2)],
  "heart jantung": [T("sine", 70, 40, 0.15, 0.9)],
  "drop tetes": [T("sine", 900, 300, 0.1, 0.5)],
  "paper kertas pageflip chalk resleting": [N("bandpass", 5000, 3000, 0.2, 0.3)],
  "beep alarm telepon": [T("square", 1000, 1000, 0.3, 0.25)],
  "blip glitch": [T("square", 600, 1500, 0.1, 0.25)],
  laser: [T("sawtooth", 1800, 200, 0.2, 0.25)],
  "clap tepuk": [N("bandpass", 1500, 1500, 0.12, 0.7)],
  "buzzer klakson mobil motor": [T("sawtooth", 120, 140, 0.6, 0.3)],
  "scratch rem": [N("bandpass", 1500, 300, 0.3, 0.4)],
  slide: [T("sine", 1500, 300, 0.5, 0.3)],
  petir: [N("lowpass", 300, 80, 1.5, 0.9)],
  kaca_pecah: [N("highpass", 3000, 6000, 0.35, 0.35)],
  "tuang goreng": [N("bandpass", 1000, 1500, 0.9, 0.25)],
  "napas helaan batuk": [N("bandpass", 800, 500, 0.5, 0.2)],
  "bayi anak tawa ayam kucing anjing": [T("sine", 500, 700, 0.3, 0.3)],
  sorak: [N("bandpass", 1000, 1200, 1.2, 0.25)],
  burung: [T("sine", 3000, 4200, 0.1, 0.2)],
  jangkrik: [N("bandpass", 4500, 4500, 6, 0.08, 8)],
  hujan: [N("highpass", 1500, 1500, 6, 0.15)],
  hujan_deras: [N("highpass", 1500, 1500, 6, 0.3)],
  angin: [N("bandpass", 300, 600, 6, 0.25)],
  ombak: [N("lowpass", 500, 900, 6, 0.35)],
  sungai: [N("bandpass", 1200, 1200, 6, 0.15)],
  api: [N("bandpass", 2000, 2000, 6, 0.12, 3)],
  kereta: [N("lowpass", 300, 300, 6, 0.3)],
  "keramaian pasar jalan kafe kantor": [N("bandpass", 800, 800, 6, 0.15)],
};
export const RECIPE: Record<string, L[]> = {};
for (const [k, v] of Object.entries(GROUPS)) k.split(" ").forEach((n) => (RECIPE[n] = v));

/** Jadwalkan satu efek di waktu absolut `when` pada konteks audio apa pun (live atau offline). */
export function playSfx(ctx: BaseAudioContext, out: AudioNode, c: SfxCall, when: number) {
  for (const [kind, type, f0, f1, d, v, q] of RECIPE[c.name] ?? RECIPE.pop) {
    const g = ctx.createGain(), vol = v * c.gain, long = d >= 3;
    g.connect(out);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vol, when + (long ? 0.8 : 0.005));
    if (long) { g.gain.setValueAtTime(vol, when + d - 0.8); g.gain.linearRampToValueAtTime(0.0001, when + d); }
    else g.gain.exponentialRampToValueAtTime(0.0001, when + d);
    let node: AudioScheduledSourceNode;
    if (kind === "t") {
      const o = ctx.createOscillator();
      o.type = type as OscillatorType;
      o.frequency.setValueAtTime(f0 * c.pitch, when);
      o.frequency.exponentialRampToValueAtTime(Math.max(1, f1 * c.pitch), when + d);
      o.connect(g); node = o;
    } else {
      const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * d), ctx.sampleRate), a = b.getChannelData(0);
      let x = 12345;
      for (let i = 0; i < a.length; i++) { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; a[i] = x / 2147483648 - 1; }
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
      s.buffer = b; f.type = type as BiquadFilterType; f.Q.value = q ?? 1;
      f.frequency.setValueAtTime(f0 * c.pitch, when);
      f.frequency.exponentialRampToValueAtTime(Math.max(20, f1 * c.pitch), when + d);
      s.connect(f); f.connect(g); node = s;
    }
    node.start(when); node.stop(when + d + 0.05);
  }
}

/** Semua efek video (waktu absolut): otomatis (boom, whoosh, tick kata) + panggilan s.sfx di kode scene. */
export function collectSfx(scenes: Scene[]): SfxCall[] {
  const out: SfxCall[] = [];
  const cv = document.createElement("canvas");
  cv.width = 720; cv.height = 1280;
  const ctx = cv.getContext("2d");
  let start = 0;
  for (const sc of scenes) {
    out.push({ name: "boom", time: start, gain: 0.5, pitch: 1 }, { name: "whoosh", time: Math.max(0, start - 0.1), gain: 0.4, pitch: 1 });
    sc.words?.forEach((w) => out.push({ name: "tick", time: start + w.at, gain: 0.12, pitch: 1.6 }));
    if (sc.code && ctx) {
      const calls: SfxCall[] = [];
      try { compile(sc.code)(makeS(0, sc.duration, sc.words ?? [], calls), ctx); } catch { /* error dilaporkan saat validasi */ }
      calls.forEach((k) => out.push({ ...k, time: start + k.time }));
    }
    start += sc.duration;
  }
  out.sort((a, b) => a.time - b.time);
  const last: Record<string, { t: number; n: number }> = {};
  for (const c of out) { // suara sama berulang cepat naik nada seperti tangga nada
    if (c.name === "tick") continue;
    const l = last[c.name], n = l && c.time - l.t < 0.5 ? Math.min(l.n + 1, 7) : 0;
    last[c.name] = { t: c.time, n }; c.pitch *= Math.pow(1.0595, n * 2);
  }
  return out;
}

/** Putar efek untuk preview mulai detik `from`. Mengembalikan fungsi stop. */
export function startPreview(calls: SfxCall[], from: number, vol: number): () => void {
  const ctx = new AudioContext(), g = ctx.createGain(), now = ctx.currentTime + 0.05;
  g.gain.value = vol; g.connect(ctx.destination);
  for (const c of calls) if (c.time >= from) playSfx(ctx, g, c, now + c.time - from);
  return () => void ctx.close();
}
