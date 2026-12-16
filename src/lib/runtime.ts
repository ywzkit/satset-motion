import type { Word } from "@/features/project/store";

export interface S {
  t: number; dur: number; p: number; rand: (i: number) => number;
  caption: { text: string; words: Word[]; size: number; maxWidth: number };
  [k: string]: unknown;
}
const cl = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const rand = (i: number) => {
  let h = Math.imul(Math.floor(i) | 0, 2654435761) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
};
export interface SfxCall { name: string; time: number; gain: number; pitch: number }

export function makeS(t: number, dur: number, words: Word[], sfx?: SfxCall[]): S {
  const ease = {
    out: (x: number) => 1 - Math.pow(1 - cl(x, 0, 1), 3),
    inOut: (x: number) => (x < 0.5 ? 4 * cl(x, 0, 1) ** 3 : 1 - Math.pow(-2 * cl(x, 0, 1) + 2, 3) / 2),
    back: (x: number) => 1 + 2.70158 * Math.pow(cl(x, 0, 1) - 1, 3) + 1.70158 * Math.pow(cl(x, 0, 1) - 1, 2),
    elastic: (x: number) => cl(x, 0, 1),
    outExpo: (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  };
  return {
    t, dur, p: t / dur, rand, ease, clamp: cl, lerp: (a: number, b: number, k: number) => a + (b - a) * k,
    wave: (f: number, a: number, ph = 0) => Math.sin(t * f * 6.2832 + ph) * a,
    spring: (st: number) => 1 - Math.exp(-6 * Math.max(0, t - st)) * Math.cos(14 * Math.max(0, t - st)),
    keys: (a: number[][]) => {
      if (t <= a[0][0]) return a[0][1];
      for (let i = 1; i < a.length; i++) if (t <= a[i][0]) return a[i - 1][1] + ((a[i][1] - a[i - 1][1]) * (t - a[i - 1][0])) / (a[i][0] - a[i - 1][0]);
      return a[a.length - 1][1];
    },
    sfx: (name: string, time: number, gain = 1, pitch = 1) => sfx?.push({ name, time, gain, pitch }),
    caption: { text: words.map((w) => w.text).join(" "), words, size: 30, maxWidth: 600 },
  };
}

const BLOCK = ["window", "document", "fetch", "Date", "performance", "setTimeout", "setInterval", "requestAnimationFrame",
  "globalThis", "self", "top", "parent", "localStorage", "indexedDB", "XMLHttpRequest", "WebSocket", "eval"];
export type SceneFn = (s: S, ctx: CanvasRenderingContext2D) => void;
/** Kompilasi kode scene; global berbahaya di-shadow jadi undefined. */
export const compile = (code: string): SceneFn =>
  new Function(...BLOCK, `return function (s, ctx) {\n${code}\n}`)(...BLOCK.map(() => undefined)) as SceneFn;

/** Render uji di beberapa waktu. Mengembalikan pesan error atau null. */
export function dryRun(code: string, dur: number, words: Word[]): string | null {
  const c = document.createElement("canvas");
  c.width = 720; c.height = 1280;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  try {
    const fn = compile(code);
    for (const t of [0, 0.3, dur / 2, dur - 0.05]) {
      ctx.save(); fn(makeS(t, dur, words), ctx); ctx.restore();
    }
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}
