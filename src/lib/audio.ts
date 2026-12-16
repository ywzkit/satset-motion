import type { Scene } from "@/features/project/store";

const HOP = 0.01;

/**
 * Sinkron scene dan kata dengan audio nyata.
 * 1) cari bagian bersuara dari energi, 2) pilih N-1 jeda terpanjang yang paling dekat
 * dengan posisi perkiraan (jeda antar baris naskah), 3) sebar kata hanya di waktu bersuara,
 * jadi jeda koma dan titik di dalam scene ikut terhitung. Mengembalikan null kalau jeda tidak cukup.
 */
export function alignPcm(scenes: Scene[], pcm: Float32Array, sr: number): Scene[] | null {
  const h = Math.round(sr * HOP), n = Math.floor(pcm.length / h);
  if (!scenes.length || n < 10) return null;
  const rms = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < h; j++) s += pcm[i * h + j] ** 2; rms[i] = Math.sqrt(s / h); }
  const peak = [...rms].sort((a, b) => a - b)[Math.floor(n * 0.95)];
  const thr = Math.max(peak * 0.08, 1e-4);

  const segs: [number, number][] = []; // bagian bersuara (frame), jeda < 60 ms digabung
  for (let i = 0; i < n; i++) {
    if (rms[i] <= thr) continue;
    const last = segs[segs.length - 1];
    if (last && i - last[1] < 6) last[1] = i + 1; else segs.push([i, i + 1]);
  }
  if (!segs.length) return null;

  const N = scenes.length, K = N - 1;
  const gaps = segs.slice(1).map((s, i) => ({ len: s[0] - segs[i][1], mid: (s[0] + segs[i][1]) / 2 })).filter((g) => g.len >= 25);
  const wt = scenes.map((s) => s.text.length + 10), sum = wt.reduce((a, b) => a + b, 0);
  const a0 = segs[0][0], span = segs[segs.length - 1][1] - a0;
  const bounds: number[] = [];
  if (K > 0) {
    if (gaps.length < K) return null;
    let cum = 0;
    const exp = Array.from({ length: K }, (_, k) => a0 + ((cum += wt[k]) / sum) * span);
    const score = (k: number, g: number) => gaps[g].len / 100 - (3 * Math.abs(gaps[g].mid - exp[k])) / span;
    const best: number[][] = [], par: number[][] = [];
    for (let k = 0; k < K; k++) {
      best[k] = []; par[k] = [];
      for (let g = 0; g < gaps.length; g++) {
        let b = k === 0 ? 0 : -Infinity, p = -1;
        if (k > 0) for (let q = 0; q < g; q++) if (best[k - 1][q] > b) { b = best[k - 1][q]; p = q; }
        best[k][g] = b + score(k, g); par[k][g] = p;
      }
    }
    let g = best[K - 1].indexOf(Math.max(...best[K - 1]));
    for (let k = K - 1; k >= 0; k--) { bounds[k] = gaps[g].mid; g = par[k][g]; }
    if (bounds.some((b) => b === undefined)) return null;
  }
  const total = pcm.length / sr;
  return scenes.map((sc, i) => {
    const fa = i === 0 ? 0 : bounds[i - 1], fb = i === K ? n : bounds[i];
    const startSec = fa * HOP, endSec = i === K ? total : fb * HOP;
    const vs = segs.map(([a, b]) => [Math.max(a, fa), Math.min(b, fb)]).filter(([a, b]) => b > a);
    const V = vs.reduce((t, [a, b]) => t + b - a, 0);
    if (V <= 0) return { ...sc, duration: endSec - startSec };
    const toks = sc.text.split(/\s+/), ws = toks.map((t) => Math.max(1, t.replace(/[^\p{L}\p{N}]/gu, "").length)), tw = ws.reduce((a, b) => a + b, 0);
    const real = (v: number) => { // posisi di waktu bersuara -> detik di scene
      for (const [a, b] of vs) { if (v <= b - a) return (a + v) * HOP - startSec; v -= b - a; }
      return (vs[vs.length - 1][1]) * HOP - startSec;
    };
    let acc = 0;
    const at = toks.map((_, k) => { const t = real((acc / tw) * V); acc += ws[k]; return t; });
    const dur = endSec - startSec;
    const words = toks.map((text, k) => ({ text, at: at[k], end: k < toks.length - 1 ? at[k + 1] : dur, key: text.toLowerCase().replace(/[^\p{L}]/gu, "") === sc.emphasis.toLowerCase() }));
    return { ...sc, duration: dur, words };
  });
}
