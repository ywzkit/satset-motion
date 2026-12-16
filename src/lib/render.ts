import type { Narasi, Scene } from "@/features/project/store";
import { compile, makeS, type SceneFn } from "@/lib/runtime";

export const compileAll = (scenes: Scene[]): (SceneFn | null)[] =>
  scenes.map((s) => { try { return s.code ? compile(s.code) : null; } catch { return null; } });

/** Satu-satunya jalur menggambar frame: dipakai player dan exporter. */
export function renderAt(ctx: CanvasRenderingContext2D, scenes: Scene[], fns: (SceneFn | null)[], bg: Narasi["background"] | null, T: number) {
  if (!scenes.length) return;
    let i = 0, start = 0;
    while (i < scenes.length - 1 && T >= start + scenes[i].duration) start += scenes[i++].duration;
    const sc = scenes[i], t = Math.max(0, Math.min(T - start, sc.duration - 0.001));
    ctx.save();
    try {
      const fn = fns[i];
      if (!fn) throw new Error("belum dianimasikan");
      fn(makeS(t, sc.duration, sc.words ?? []), ctx);
    } catch (e) {
      ctx.restore(); ctx.save();
      const b = bg?.[sc.theme], g = ctx.createLinearGradient(0, 0, 0, 1280);
      g.addColorStop(0, b?.top ?? "#FBE3C0"); g.addColorStop(1, b?.bottom ?? "#F2B36E");
      ctx.fillStyle = g; ctx.fillRect(0, 0, 720, 1280);
      ctx.fillStyle = sc.theme === "paper" ? "#14233A" : "#F7F3E8"; ctx.textAlign = "center"; ctx.font = "700 34px Arial, sans-serif";
      sc.text.match(/.{1,28}(\s|$)/g)?.forEach((l, k) => ctx.fillText(l.trim(), 360, 560 + k * 46));
      ctx.font = "22px Arial, sans-serif"; ctx.globalAlpha = 0.7; ctx.fillText(`Scene ${i + 1}: ${(e as Error).message}`, 360, 1100);
    }
    ctx.restore();
}
