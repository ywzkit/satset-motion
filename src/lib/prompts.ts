import ide from "@/prompts/ide.md?raw";
import narasi from "@/prompts/narasi.md?raw";
import kode from "@/prompts/kode.md?raw";
import type { Idea, Narasi, Scene } from "@/features/project/store";
import { GAYA, JENIS, ORANG, POV_RULE, TIPE, TIPE_SARAN, TOKOH_RULE, type Opsi } from "@/lib/options";

export const fill = (t: string, v: Record<string, string | number>) =>
  t.replace(/\{\{(\w+)\}\}/g, (_, k: string) => String(v[k] ?? ""));
export const durLabel = (s: number) => (s < 60 ? `${s} dtk` : `${s / 60} mnt`);

const brief = (o: Opsi, topik: string, durasi: number) => [
  topik && `- Topik: ${topik}`,
  `- Jenis konten: ${JENIS[o.jenis].label}`, `- Audiens: ${o.audiens}`, `- Nada dan emosi: ${o.tone}`, `- Bahasa: ${o.bahasa}`,
  `- Durasi: ${durLabel(durasi)}`, `- Tokoh di video: ${TOKOH_RULE[o.karakter].split(".")[0]}`,
  `- Arah gaya visual: ${o.visual}`, o.catatan.trim() && `- Catatan kreator: ${o.catatan.trim()}`, o.penutup.trim() && `- Penutup yang diminta: ${o.penutup.trim()}`,
].filter(Boolean).join("\n");

export const buildIde = (o: Opsi, topik: string, durasi: number) =>
  fill(ide, { brief: brief(o, topik, durasi), jumlah: 5, aturan_jenis: JENIS[o.jenis].ide, aturan_tokoh: TOKOH_RULE[o.karakter], durasi: durLabel(durasi) });

/** 141 kata per menit dan ±7,5 detik per scene, sama seperti contoh prompt asli. */
export const plan = (durasi: number) => {
  const n = Math.max(2, Math.round(durasi / 7.5));
  return { n, kata: Math.round((durasi / 60) * 141), rata: (durasi / n).toFixed(1) };
};
const tipeInfo = (o: Opsi) => {
  const ids = Object.keys(TIPE).filter((k) => !(k === "dialog" && o.karakter === "tanpa"));
  return `- "tipe": susunan layar scene (supaya antar scene tidak terasa satu layout yang diulang). Pilih id sesuai isi kalimat scene itu:\n${ids.map((k) => `  - "${k}": ${TIPE[k].label}, ${TIPE[k].arahan}`).join("\n")}\n  Cocok untuk jenis konten ini: ${TIPE_SARAN[o.jenis]}. Jangan 3 scene berturut-turut dengan tipe sama, dan pakai minimal 3 tipe berbeda kalau scene 6 atau lebih.`;
};

export const buildNarasi = (i: Idea, o: Opsi, topik: string, durasi: number) =>
  fill(narasi, {
    brief: brief(o, topik, durasi), judul: i.title, hook: i.hook, isi: i.angle, gaya_visual: i.visualStyle,
    tokoh_ide: i.tokoh ? `\n- Tokoh utama (usulan ide): ${i.tokoh}` : "", gaya_tulis: GAYA[o.gaya].tulis, pov_rule: POV_RULE[o.pov],
    alur: JENIS[o.jenis].alur, penutup_note: o.penutup.trim() ? ` dan memenuhi permintaan ini: ${o.penutup.trim()}` : "",
    aturan_tokoh: TOKOH_RULE[o.karakter], arah_gaya: o.visual === "Biar Claude yang rancang" ? "bebas, pilih yang paling kuat untuk isi video" : o.visual,
    tipe_info: tipeInfo(o), durasi: durLabel(durasi), ...plan(durasi),
  });

const TH = {
  paper: "TERANG: latar keseluruhan terang/pastel (subtitle ditulis gelap)",
  dusk: "MENENGAH: latar berwarna dengan kecerahan sedang (subtitle ditulis terang dengan outline)",
  night: "GELAP: latar keseluruhan gelap (subtitle ditulis terang)",
};
const F = "`".repeat(3);

/** Prompt animasi untuk scene [from, to) (indeks 0-based). */
export function buildKode(nr: Narasi, scenes: Scene[], from: number, to: number, karakter = "wajah", catatan = "") {
  const part = scenes.slice(from, to);
  const blocks = part.map((s, k) => [
    `### SCENE ${from + k + 1}`,
    `- Teks narasi (diucapkan & tampil sebagai subtitle): "${s.text}"`,
    `- Ide visual: ${s.visual}`,
    `- Tema latar: ${TH[s.theme]}`,
    `- Tipe scene: ${TIPE[s.tipe ?? "adegan"]?.label}. Susunan: ${TIPE[s.tipe ?? "adegan"]?.arahan}`,
    `- Durasi: ${s.duration.toFixed(2)} detik (gerakan mengisi seluruh durasi ini)`,
    `- Waktu kata diucapkan (detik dari awal scene): ${(s.words ?? []).map((w) => `${w.text} ${w.at.toFixed(1)}`).join(" · ")}`,
  ].join("\n"));
  const rev = catatan.trim() && part[0]?.code ? `\n\n## Revisi\nCatatan revisi dari kreator: ${catatan.trim()}\nKode scene saat ini (perbaiki sesuai catatan, pertahankan yang sudah bagus, tulis ulang bila perlu):\n${F}js\n${part[0].code}\n${F}` : catatan.trim() ? `\nCatatan revisi dari kreator: ${catatan.trim()}` : "";
  const prev = from > 0 ? `\nScene sebelum ini: ${scenes[from - 1].visual} (sambung suasananya, jangan diulang persis).` : "";
  const marks = part.map((_, k) => `// ===== SCENE ${from + k + 1} =====\n// @advanced\n// ...kode scene ini...`).join("\n\n");
  const tugas = `## Tugas\nTulis kode untuk ${part.length} scene berikut. Setiap scene berdiri sendiri (hanya melihat \`s\` dan \`ctx\`). Tiap scene punya tipe susunan layar sendiri (lihat "Tipe scene"): ikuti supaya antar scene terasa beragam, bukan satu layout yang diulang. Palet, subtitle, dan bahasa visual tetap satu video.${prev}\n\n${blocks.join("\n\n")}${rev}\n\n## Format jawaban (penting)\nTulis SEMUA scene di dalam SATU blok kode ${F}js, dipisah baris penanda persis seperti ini:\n\n${F}js\n${marks}\n${F}`;
  return fill(kode, { orang: ORANG[karakter] + (nr.character && karakter !== "tanpa" ? `\nTokoh utama (ciri tetap, WAJIB sama di semua scene): ${nr.character}` : ""), gaya_nama: nr.newStyle.name, gaya_prompt: nr.newStyle.prompt, warna: nr.newStyle.colors.join(", "), tugas });
}
