/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Idea, Narasi, Scene } from "@/features/project/store";
import { TIPE } from "@/lib/options";

const TRUNC = "Claude menjawab bahwa perintah terpotong. Kirim ulang lewat File .md.";
export function extractJson(txt: string): any {
  const t = txt.replace(/\r\n/g, "\n");
  if (/PERINTAH TERPOTONG/.test(t) && !t.includes("{")) throw new Error(TRUNC);
  const f = t.match(/```(?:json)?\s*\n([\s\S]*?)```/);
  const s = f ? f[1] : t;
  const a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a < 0 || b < a) throw new Error("JSON tidak ditemukan di jawaban. Tempel jawaban Claude utuh.");
  const raw = s.slice(a, b + 1);
  try { return JSON.parse(raw); } catch { /* coba perbaiki */ }
  try { return JSON.parse(repair(raw)); }
  catch (e) { throw new Error("JSON rusak atau terpotong: " + (e as Error).message + ". Coba mode jawaban .txt."); }
}

/** Perbaiki yang sering rusak: baris baru/tab mentah di dalam string, tanda kutip pintar sebagai pembatas, koma sisa. */
function repair(s: string): string {
  let out = "", inStr = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inStr && c === "\\") { out += c + (s[++i] ?? ""); continue; }
    if (c === '"') inStr = !inStr;
    else if (inStr && c === "\n") { out += "\\n"; continue; }
    else if (inStr && c === "\t") { out += "\\t"; continue; }
    out += c;
  }
  return out.replace(/,\s*([}\]])/g, "$1");
}

/** Ratakan nilai apa pun (array, objek bersarang) jadi satu teks. */
export const str = (v: unknown): string =>
  Array.isArray(v) ? v.map(str).join(" ") : v && typeof v === "object" ? Object.values(v).filter((x) => typeof x !== "number").map(str).join(" ") : v == null ? "" : String(v);

/** Hook thumbnail harus { atas, besar, bawah, scene }. Terima array, string, atau objek yang bentuknya meleset. */
export function normHook(h: any, n: number): Narasi["hook"] {
  const sc = (x: unknown) => Math.min(n, Math.max(1, Math.round(Number(x)) || 1));
  if (Array.isArray(h)) return { atas: str(h[0]), besar: str(h[1]), bawah: str(h[2]), scene: sc(h[3]) };
  if (h && typeof h === "object") return { atas: str(h.atas), besar: str(h.besar), bawah: str(h.bawah), scene: sc(h.scene) };
  return { atas: "", besar: str(h), bawah: "", scene: 1 };
}

export function parseIdeas(txt: string): Idea[] {
  const o = extractJson(txt);
  if (!Array.isArray(o.ideas) || !o.ideas.length) throw new Error('Field "ideas" kosong atau tidak ada.');
  return o.ideas.map((x: any, i: number) => {
    const r: Record<string, string> = {};
    for (const k of ["title", "hook", "angle", "visualStyle"]) {
      r[k] = str(x?.[k]).trim();
      if (!r[k]) throw new Error(`Ide ${i + 1}: field "${k}" kosong atau tidak ada (isi diterima: ${JSON.stringify(x?.[k])?.slice(0, 60)}).`);
    }
    r.tokoh = str(x?.tokoh).trim();
    return r as unknown as Idea;
  });
}

export function parseNarasi(txt: string, n: number): { narasi: Narasi; scenes: Scene[]; warnings: string[] } {
  const o = extractJson(txt), warnings: string[] = [];
  if (!o.newStyle?.prompt || !o.newStyle?.name || !Array.isArray(o.newStyle.colors)) throw new Error('Field "newStyle" tidak lengkap.');
  if (!o.background?.paper || !o.background?.dusk || !o.background?.night) throw new Error('Field "background" harus punya paper, dusk, night.');
  if (!Array.isArray(o.scenes) || o.scenes.length !== n) throw new Error(`Harus ${n} scene, jawaban berisi ${o.scenes?.length ?? 0}.`);
  o.scenes.forEach((s: any, i: number) => {
    const w = `Scene ${i + 1}`;
    if (!s.text || !s.visual) throw new Error(`${w}: "text" atau "visual" kosong.`);
    if (!["paper", "dusk", "night"].includes(s.theme)) throw new Error(`${w}: theme "${s.theme}" tidak dikenal.`);
    if (typeof s.duration !== "number") throw new Error(`${w}: "duration" bukan angka.`);
    if (!TIPE[s.tipe]) { if (s.tipe) warnings.push(`${w}: tipe "${s.tipe}" tidak dikenal, dipakai "adegan".`); s.tipe = "adegan"; }
    if (!String(s.text).toLowerCase().includes(String(s.emphasis ?? "").toLowerCase())) warnings.push(`${w}: emphasis tidak ada di teks.`);
  });
  const words = o.scenes.reduce((a: number, s: any) => a + String(s.text).trim().split(/\s+/).length, 0);
  warnings.push(`Total ${words} kata.`);
  const tp = o.scenes.map((s: any) => s.tipe);
  if (new Set(tp).size < Math.min(3, n) || tp.some((x: string, i: number) => i > 1 && x === tp[i - 1] && x === tp[i - 2])) warnings.push("Tipe scene kurang bervariasi. Pakai tombol revisi di tahap Animasi untuk mengubahnya.");
  if (/\?\?|\n\?/.test(JSON.stringify(o.seo ?? {}))) warnings.push("Emoji di SEO tampak rusak (muncul tanda ?).");
  const { scenes, ...narasi } = o;
  if (!o.hook || Array.isArray(o.hook) || typeof o.hook !== "object") warnings.push("Hook bukan objek, diperbaiki otomatis.");
  narasi.hook = normHook(o.hook, n);
  narasi.character = str(o.character).trim();
  return { narasi, scenes, warnings };
}

const FORBID = ["Math.random", "requestAnimationFrame", "setTimeout", "setInterval", "performance", "window", "document", "fetch", "getImageData", "putImageData", "setTransform", "resetTransform", "ctx.filter", "devicePixelRatio"];
export type CodeResult = Record<number, { code?: string; error?: string }>;

/** Pisahkan jawaban kode per scene, lalu cek statis dan kompilasi. */
export function parseCode(txt: string, expected: number[]): CodeResult {
  const body = txt.replace(/\r\n/g, "\n");
  if (/PERINTAH TERPOTONG/.test(body) && body.length < 200) throw new Error(TRUNC);
  const f = body.match(/```(?:js|javascript)?\s*\n([\s\S]*?)(?:```|$)/);
  const parts = (f ? f[1] : body).split(/^\/\/ ===== SCENE (\d+) =====[ \t]*$/m);
  const found: Record<number, string> = {};
  for (let i = 1; i < parts.length; i += 2) found[+parts[i]] = parts[i + 1].replace(/^\n+/, "").trimEnd();
  const out: CodeResult = {};
  for (const n of expected) {
    const code = found[n];
    if (!code) { out[n] = { error: "tidak ada di jawaban" }; continue; }
    if (code.split("\n")[0].trim() !== "// @advanced") { out[n] = { error: "baris pertama harus // @advanced" }; continue; }
    const bad = FORBID.find((k) => code.includes(k));
    if (bad) { out[n] = { error: `memakai yang terlarang: ${bad}` }; continue; }
    try { new Function("s", "ctx", code); out[n] = { code }; }
    catch (e) { out[n] = { error: "syntax: " + (e as Error).message }; }
  }
  return out;
}

/** Bagi total durasi audio ke scene sesuai panjang teks, lalu waktu kata di tiap scene. */
export function alignScenes(scenes: Scene[], total: number): Scene[] {
  const wt = scenes.map((s) => s.text.length + 10), sum = wt.reduce((a, b) => a + b, 0);
  return scenes.map((s, i) => {
    const duration = (wt[i] / sum) * total, toks = s.text.split(/\s+/);
    const ws = toks.map((t) => t.length + (/[.,?!]["”]?$/.test(t) ? 4 : 0) + 1), tw = ws.reduce((a, b) => a + b, 0);
    let acc = 0;
    const words = toks.map((text, k) => {
      const at = (acc / tw) * duration * 0.92; acc += ws[k];
      return { text, at, end: (acc / tw) * duration * 0.92, key: text.toLowerCase().replace(/[^\p{L}]/gu, "") === s.emphasis.toLowerCase() };
    });
    return { ...s, duration, words };
  });
}
