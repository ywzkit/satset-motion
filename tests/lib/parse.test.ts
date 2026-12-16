import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { alignScenes, extractJson, parseCode, parseIdeas, parseNarasi } from "@/lib/parse";
import { buildIde, buildKode, buildNarasi } from "@/lib/prompts";
import { DEFAULT_OPSI, GAYA } from "@/lib/options";

const f = (n: string) => readFileSync(`tests/fixtures/${n}`, "utf8");

describe("parser dengan jawaban Claude asli", () => {
  it("ide: 5 ide valid", () => expect(parseIdeas(f("hasil-ide.txt"))).toHaveLength(5));
  it("narasi: 8 scene, ada peringatan emoji rusak", () => {
    const r = parseNarasi(f("hasil-narasi.txt"), 8);
    expect(r.scenes).toHaveLength(8);
    expect(r.narasi.newStyle.name).toBe("Kaca Pasang");
    expect(r.warnings.join(" ")).toMatch(/Emoji/);
  });
  it("narasi: menolak jumlah scene salah", () => expect(() => parseNarasi(f("hasil-narasi.txt"), 6)).toThrow(/6 scene/));
  it("kode: 3 scene lolos cek statis dan kompilasi (CRLF, tanpa pagar)", () => {
    const r = parseCode(f("hasil-scene-kode.txt"), [1, 2, 3]);
    expect([1, 2, 3].every((n) => r[n].code && !r[n].error)).toBe(true);
  });
  it("kode: scene yang tidak ada dilaporkan", () => expect(parseCode(f("hasil-scene-kode.txt"), [4])[4].error).toMatch(/tidak ada/));
  it("kode: kata terlarang ditolak", () => expect(parseCode("// ===== SCENE 1 =====\n// @advanced\nMath.random()", [1])[1].error).toMatch(/Math.random/));
  it("PERINTAH TERPOTONG dikenali", () => expect(() => extractJson("PERINTAH TERPOTONG")).toThrow(/terpotong/));
});

describe("penyusun prompt", () => {
  const nr = parseNarasi(f("hasil-narasi.txt"), 8);
  const scenes = alignScenes(nr.scenes, 69.17);
  it("tidak ada placeholder tersisa", () => {
    const all = [buildIde(DEFAULT_OPSI, "topik x", 60), buildNarasi(parseIdeas(f("hasil-ide.txt"))[1], DEFAULT_OPSI, "topik x", 60), buildKode(nr.narasi, scenes, 3, 6)];
    all.forEach((t) => expect(t).not.toMatch(/\{\{\w+\}\}/));
  });
  it("batch ke-2 membawa 'Scene sebelum ini' dan penanda scene 4-6", () => {
    const t = buildKode(nr.narasi, scenes, 3, 6);
    expect(t).toContain("Scene sebelum ini:");
    expect(t).toContain("// ===== SCENE 6 =====");
    expect(t.trimEnd().endsWith("=== AKHIR PERINTAH ===")).toBe(true);
  });
  it("durasi scene dari audio dijumlah sama dengan total", () =>
    expect(scenes.reduce((a, s) => a + s.duration, 0)).toBeCloseTo(69.17, 2));
});

import { compile, makeS } from "@/lib/runtime";
describe("runtime", () => {
  it("kode boleh mendeklarasikan nama yang di-shadow (top, self, parent)", () => {
    const fn = compile("const top = 5, self = 2; let parent = top + self; ctx.v = parent;");
    const ctx = {} as unknown as CanvasRenderingContext2D & { v?: number };
    fn(makeS(0, 1, []), ctx);
    expect(ctx.v).toBe(7);
  });
  it("global berbahaya tidak terbaca", () => {
    const fn = compile("ctx.v = typeof window + typeof document + typeof fetch;");
    const ctx = {} as unknown as CanvasRenderingContext2D & { v?: string };
    fn(makeS(0, 1, []), ctx);
    expect(ctx.v).toBe("undefinedundefinedundefined");
  });
  it("s.rand deterministik", () => expect(makeS(0, 1, []).rand(5)).toBe(makeS(3, 9, []).rand(5)));
});

import { RECIPE, collectSfx } from "@/lib/sfx";
describe("efek suara", () => {
  const names = "pop tick click tap thud boing swish whoosh boom rise ding sparkle coin cash type shutter heart tock rocket notify drop paper chalk beep blip laser step pageflip bubble snap clap impact kick braam swipe whip glitch stamp slide scratch buzzer correct tada magic hujan hujan_deras angin keramaian pasar jalan burung jangkrik ombak sungai api kereta anak kafe kantor petir pintu pintu_buka ketuk langkah lari jantung tepuk sorak tawa bayi ayam kucing anjing motor mobil klakson rem jam alarm telepon notif ketik koin kasir tuang tetes kaca_pecah goreng bel kamera kertas resleting korek ledakan pukul napas batuk helaan".split(" ");
  it("semua nama efek di prompt punya resep", () => expect(names.filter((n) => !RECIPE[n])).toEqual([]));
  it("efek otomatis: boom+whoosh per scene dan tick per kata", () => {
    const sc = alignScenes(parseNarasi(f("hasil-narasi.txt"), 8).scenes, 69.17);
    const c = collectSfx(sc);
    expect(c.filter((x) => x.name === "boom")).toHaveLength(8);
    expect(c.filter((x) => x.name === "tick").length).toBe(sc.reduce((a, s) => a + (s.words?.length ?? 0), 0));
  });
});

describe("toleransi bentuk jawaban", () => {
  const ide = (hook: unknown) => JSON.stringify({ ideas: [{ title: "t", hook, angle: "a", visualStyle: "v" }] });
  it("ide: hook berupa array atau objek diratakan jadi teks", () => {
    expect(parseIdeas(ide(["Di depan laut,", "di belakang tentara"]))[0].hook).toBe("Di depan laut, di belakang tentara");
    expect(parseIdeas(ide({ atas: "A", besar: "B", bawah: "c", scene: 3 }))[0].hook).toBe("A B c");
  });
  it("ide: pesan error menyebut isi yang diterima", () => expect(() => parseIdeas(ide(null))).toThrow(/hook/));
  it("narasi: hook array jadi objek valid", () => {
    const o = JSON.parse(f("hasil-narasi.txt")); o.hook = ["DI DEPAN LAUT,", "DI BELAKANG TENTARA", "tapi tenang.", 3];
    const r = parseNarasi(JSON.stringify(o), 8);
    expect(r.narasi.hook).toEqual({ atas: "DI DEPAN LAUT,", besar: "DI BELAKANG TENTARA", bawah: "tapi tenang.", scene: 3 });
    expect(r.warnings.join(" ")).toMatch(/Hook/);
  });
  it("narasi: scene hook di luar rentang dijepit", () => {
    const o = JSON.parse(f("hasil-narasi.txt")); o.hook.scene = 99;
    expect(parseNarasi(JSON.stringify(o), 8).narasi.hook.scene).toBe(8);
  });
  it("JSON dengan baris baru mentah di dalam string tetap terbaca", () =>
    expect(extractJson('{"a": "baris1\nbaris2", "b": [1,],}').a).toBe("baris1\nbaris2"));
});

describe("prompt custom", () => {
  const idea = parseIdeas(f("hasil-ide.txt"))[1];
  it("ide: brief memuat topik dan semua opsi, hook diminta string", () => {
    const t = buildIde({ ...DEFAULT_OPSI, jenis: "tips", tone: "Jenaka", catatan: "latar kampung" }, "hemat listrik", 60);
    for (const s of ["hemat listrik", "Tips / edukasi", "Jenaka", "latar kampung", "SATU kalimat teks biasa", "WAJAH ekspresif"]) expect(t).toContain(s);
    expect(t).not.toMatch(/\{\{\w+\}\}/);
  });
  it("narasi: gaya bicara, sudut pandang, penutup, dan tokoh ikut terkirim", () => {
    const t = buildNarasi({ ...idea, tokoh: "ibu berhijab biru" }, { ...DEFAULT_OPSI, gaya: "jenaka", pov: "pertama", penutup: "ajak follow" }, "x", 60);
    for (const s of [GAYA.jenaka.tulis, 'sebagai "aku"', "ajak follow", "ibu berhijab biru", '"character"', "Hook thumbnail"]) expect(t).toContain(s);
  });
  it("narasi: tiap gaya bicara menghasilkan prompt berbeda", () =>
    expect(new Set(Object.keys(GAYA).map((g) => buildNarasi(idea, { ...DEFAULT_OPSI, gaya: g }, "x", 60))).size).toBe(Object.keys(GAYA).length));
  it("kode: karakter bermuka mengganti aturan faceless", () => {
    const nr = parseNarasi(f("hasil-narasi.txt"), 8), sc = alignScenes(nr.scenes, 69);
    const a = buildKode({ ...nr.narasi, character: "pria berjubah jingga" }, sc, 0, 3, "wajah"), b = buildKode(nr.narasi, sc, 0, 3, "faceless");
    expect(a).toContain("pria berjubah jingga"); expect(a).not.toContain("WAJIB FACELESS"); expect(b).toContain("WAJIB FACELESS");
  });
  it("ide: field tokoh dibaca, boleh kosong", () => {
    const i = parseIdeas(JSON.stringify({ ideas: [{ title: "t", hook: "h", angle: "a", visualStyle: "v", tokoh: "anak kecil" }, { title: "t", hook: "h", angle: "a", visualStyle: "v" }] }));
    expect([i[0].tokoh, i[1].tokoh]).toEqual(["anak kecil", ""]);
  });
});

describe("scene dinamis", () => {
  const nr = parseNarasi(f("hasil-narasi.txt"), 8);
  it("tipe kosong dari Claude jadi adegan dan ada peringatan variasi", () => {
    expect(nr.scenes.every((s: { tipe?: string }) => s.tipe === "adegan")).toBe(true);
    expect(nr.warnings.join(" ")).toMatch(/kurang bervariasi/);
  });
  it("narasi: prompt meminta tipe dan variasi ritme; dialog disaring untuk tanpa tokoh", () => {
    const idea = parseIdeas(f("hasil-ide.txt"))[0];
    const full = buildNarasi(idea, DEFAULT_OPSI, "x", 60);
    expect(full).toContain('  - "dialog"'); expect(full).toContain('"tipe": "adegan",');
    expect(buildNarasi(idea, { ...DEFAULT_OPSI, karakter: "tanpa" }, "x", 60)).not.toContain('  - "dialog"');
    expect(buildNarasi(idea, DEFAULT_OPSI, "x", 60)).toContain("BERVARIASI");
  });
  it("kode: tipe scene dan catatan revisi (dengan kode lama) masuk prompt", () => {
    const sc = alignScenes(nr.scenes, 69).map((s, i) => (i === 3 ? { ...s, tipe: "angka", code: "// @advanced\nctx.fillRect(0,0,1,1);" } : s));
    const t = buildKode(nr.narasi, sc, 3, 4, "wajah", "lebih dramatis");
    for (const s of ["Tipe scene: Angka / fakta", "lebih dramatis", "ctx.fillRect(0,0,1,1);", "// ===== SCENE 4 ====="]) expect(t).toContain(s);
  });
});
