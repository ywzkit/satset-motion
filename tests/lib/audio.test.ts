import { describe, it, expect } from "vitest";
import { alignPcm } from "@/lib/audio";
import type { Scene } from "@/features/project/store";

const sr = 8000;
/** Bangun audio sintetis: [mulai, selesai] detik berisi nada, sisanya senyap. */
const synth = (total: number, bursts: [number, number][]) => {
  const x = new Float32Array(total * sr);
  for (const [a, b] of bursts) for (let i = a * sr; i < b * sr; i++) x[i] = 0.5 * Math.sin((2 * Math.PI * 220 * i) / sr);
  return x;
};
const sc = (text: string): Scene => ({ text, visual: "", theme: "dusk", duration: 7, emphasis: "kata", camera: "push" });

describe("alignPcm", () => {
  // scene 1: 0.2-2.0 (ada koma di 1.0-1.3), jeda 0.6, scene 2: 2.6-4.0, jeda 0.6, scene 3: 4.6-5.6
  const pcm = synth(6, [[0.2, 1.0], [1.3, 2.0], [2.6, 4.0], [4.6, 5.6]]);
  const scenes = [sc("satu dua tiga empat, lima enam"), sc("tujuh delapan sembilan kata sepuluh"), sc("sebelas dua belas")];
  const r = alignPcm(scenes, pcm, sr)!;
  it("batas scene jatuh di jeda panjang, bukan di koma", () => {
    expect(r[0].duration).toBeGreaterThan(2.0); expect(r[0].duration).toBeLessThan(2.6);
    expect(r[1].duration).toBeGreaterThan(1.9); expect(r[1].duration).toBeLessThan(2.3);
  });
  it("total durasi sama dengan panjang audio", () => expect(r.reduce((a, s) => a + s.duration, 0)).toBeCloseTo(6, 2));
  it("waktu kata naik terus, di dalam scene, dan melewati jeda koma", () => {
    const w = r[0].words!;
    w.forEach((x, i) => { expect(x.at).toBeGreaterThanOrEqual(0); expect(x.at).toBeLessThanOrEqual(r[0].duration); if (i) expect(x.at).toBeGreaterThanOrEqual(w[i - 1].at); });
    expect(w[3].at).toBeLessThan(1.0); // "empat," sebelum jeda koma
    expect(w[4].at).toBeGreaterThanOrEqual(1.25); // "lima" baru setelah jeda
  });
  it("null kalau jeda tidak cukup", () => expect(alignPcm(scenes, synth(6, [[0.2, 5.6]]), sr)).toBeNull());
});
