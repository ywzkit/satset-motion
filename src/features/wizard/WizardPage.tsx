import { useEffect, useState } from "react";
import { IconCheck, IconCopy, IconDownload, IconExternalLink } from "@tabler/icons-react";
import { useProject, type Scene } from "@/features/project/store";
import ExportPanel from "@/features/export/ExportPanel";
import Player from "@/features/player/Player";
import { toast } from "@/features/toast/store";
import { idb } from "@/lib/idb";
import { alignScenes, parseCode, parseIdeas, parseNarasi } from "@/lib/parse";
import { buildIde, buildKode, buildNarasi, plan } from "@/lib/prompts";
import { AUDIENS, BAHASA, GAYA, JENIS, KARAKTER, POV, TIPE, TONE, VISUAL, labels, type Opsi } from "@/lib/options";
import { alignPcm } from "@/lib/audio";
import { dryRun } from "@/lib/runtime";

const STEPS = ["1. Ide", "2. Narasi", "3. Suara", "4. Animasi"];
const BATCH = 3;
const btn = "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold";
const solid = `${btn} bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-40`;
const soft = `${btn} bg-orange-100 text-orange-800 hover:bg-orange-200 dark:bg-orange-950 dark:text-orange-200`;
const card = "rounded-xl border border-orange-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900";

const save = (name: string, text: string) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
};

/** Satu siklus: salin prompt, kirim ke Claude, tempel jawaban, validasi. */
function PromptPanel({ prompt, name, onApply }: { prompt: string; name: string; onApply: (t: string) => string | void }) {
  const [txt, setTxt] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const apply = () => {
    try { setMsg({ ok: true, t: onApply(txt) || "Jawaban diterima." }); setTxt(""); }
    catch (e) { setMsg({ ok: false, t: (e as Error).message }); }
  };
  return (
    <div className={`${card} space-y-3`}>
      <div className="flex flex-wrap items-center gap-2">
        <button className={solid} onClick={() => void navigator.clipboard.writeText(prompt).then(() => toast.success("Prompt disalin. Tempel di chat Claude."))}><IconCopy size={16} />Salin prompt</button>
        <button className={soft} onClick={() => save(`${name}.md`, prompt)}><IconDownload size={16} />File .md</button>
        {prompt.length < 5000 && <a className={soft} target="_blank" rel="noreferrer" href={`https://claude.ai/new?q=${encodeURIComponent(prompt)}`}><IconExternalLink size={16} />Buka di Claude</a>}
        <span className="text-xs text-slate-500">{prompt.length.toLocaleString("id-ID")} karakter{prompt.length >= 5000 && ", terlalu panjang untuk link. Pakai File .md"}</span>
      </div>
      <textarea value={txt} onChange={(e) => setTxt(e.target.value)} rows={4} placeholder="Tempel jawaban Claude di sini" className="w-full rounded-lg border border-orange-200 bg-orange-50/40 p-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950" />
      <div className="flex items-center gap-3">
        <button className={solid} disabled={!txt.trim()} onClick={apply}>Terapkan jawaban</button>
        {msg && <p className={`text-sm ${msg.ok ? "text-green-700 dark:text-green-400" : "text-red-600"}`}>{msg.t}</p>}
      </div>
    </div>
  );
}

function Sel({ label, value, opts, onChange }: { label: string; value: string; opts: Record<string, string> | string[]; onChange: (v: string) => void }) {
  const e = Array.isArray(opts) ? opts.map((x) => [x, x]) : Object.entries(opts);
  return (
    <label className="text-sm font-semibold">{label}
      <select value={value} onChange={(ev) => onChange(ev.target.value)} className="mt-1 w-full rounded-lg border border-orange-200 p-2 font-normal dark:border-slate-700 dark:bg-slate-950">
        {e.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
    </label>
  );
}
const Txt = ({ label, value, ph, onChange }: { label: string; value: string; ph: string; onChange: (v: string) => void }) => (
  <label className="text-sm font-semibold sm:col-span-3">{label}
    <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={ph} className="mt-1 w-full rounded-lg border border-orange-200 p-2 font-normal dark:border-slate-700 dark:bg-slate-950" />
  </label>
);

export default function WizardPage() {
  const p = useProject();
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [open, setOpen] = useState(0);
  const [rev, setRev] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const setTipe = (i: number, v: string) => p.set({ scenes: p.scenes.map((s, j) => (j === i ? { ...s, tipe: v } : s)) });
  const { n } = plan(p.durasi);
  const setO = (k: keyof Opsi, v: string) => p.set({ opsi: { ...p.opsi, [k]: v } });
  const idea = p.chosen !== null ? p.ideas[p.chosen] : null;
  const hasWords = p.scenes.length > 0 && p.scenes.every((s) => s.words);

  useEffect(() => {
    void idb.get<Blob>("audio-blob").then((b) => { if (b) setAudioUrl(URL.createObjectURL(b)); });
  }, []);

  const onAudio = async (file: Blob) => {
    try {
      const buf = await new AudioContext().decodeAudioData(await file.arrayBuffer());
      await idb.set("audio-blob", file);
      setAudioUrl(URL.createObjectURL(file));
      const aligned = alignPcm(p.scenes, buf.getChannelData(0), buf.sampleRate);
      p.set({ scenes: aligned ?? alignScenes(p.scenes, buf.duration) });
      toast.success(aligned ? `Audio ${buf.duration.toFixed(1)} detik, subtitle disamakan dengan suara` : "Jeda antar scene tidak terdeteksi, waktu kata dihitung dari panjang teks");
    } catch { toast.error("File audio tidak bisa dibaca"); }
  };

  const resync = async () => { const b = await idb.get<Blob>("audio-blob"); if (b) await onAudio(b); };

  const applyCode = (from: number, to: number) => (txt: string) => {
    const nums = Array.from({ length: to - from }, (_, k) => from + k + 1);
    const res = parseCode(txt, nums);
    const scenes = [...p.scenes], bad: string[] = [];
    nums.forEach((num) => {
      const r = res[num], sc = scenes[num - 1];
      const err = r.error ?? (r.code ? dryRun(r.code, sc.duration, sc.words ?? []) : "kosong");
      if (err || !r.code) bad.push(`Scene ${num}: ${err}`);
      else scenes[num - 1] = { ...sc, code: r.code };
    });
    p.set({ scenes });
    if (bad.length) throw new Error(`${nums.length - bad.length}/${nums.length} scene diterima. ${bad.join("; ")}`);
    return `${nums.length}/${nums.length} scene valid.`;
  };

  const batches = Array.from({ length: Math.ceil(p.scenes.length / BATCH) }, (_, i) => [i * BATCH, Math.min(p.scenes.length, (i + 1) * BATCH)]);
  const need = (ok: boolean, t: string, body: React.ReactNode) => (ok ? body : <p className={card}>{t}</p>);

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-orange-50/50 dark:bg-slate-950">
      <nav className="flex gap-1 border-b border-orange-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-slate-900">
        {STEPS.map((s, i) => (
          <button key={s} onClick={() => p.set({ step: i })} className={`rounded-lg px-4 py-1.5 text-sm font-semibold ${p.step === i ? "bg-orange-500 text-white" : "text-slate-600 hover:bg-orange-100 dark:text-slate-300 dark:hover:bg-slate-800"}`}>{s}</button>
        ))}
        <button className="ml-auto text-xs text-slate-500 underline" onClick={() => { if (confirm("Mulai project baru? Semua data hilang.")) { p.reset(); void idb.del("audio-blob"); setAudioUrl(null); } }}>Project baru</button>
      </nav>
      <div className="grid min-h-0 flex-1 gap-6 overflow-y-auto p-4 lg:grid-cols-[1fr_320px]">
        <div className="mx-auto w-full max-w-3xl space-y-4">
          {p.step === 0 && (<>
            <div className={`${card} grid gap-3 sm:grid-cols-[1fr_140px]`}>
              <label className="text-sm font-semibold">Topik video
                <input value={p.topik} onChange={(e) => p.set({ topik: e.target.value })} placeholder="mis. cerita tentang nabi musa dan mukjizatnya" className="mt-1 w-full rounded-lg border border-orange-200 p-2 font-normal dark:border-slate-700 dark:bg-slate-950" />
              </label>
              <label className="text-sm font-semibold">Durasi
                <select value={p.durasi} onChange={(e) => p.set({ durasi: +e.target.value })} className="mt-1 w-full rounded-lg border border-orange-200 p-2 font-normal dark:border-slate-700 dark:bg-slate-950">
                  <option value={60}>1 mnt</option><option value={120}>2 mnt</option>
                </select>
              </label>
            </div>
            <div className={`${card} grid gap-3 sm:grid-cols-3`}>
              <Sel label="Jenis konten" value={p.opsi.jenis} opts={labels(JENIS)} onChange={(v) => setO("jenis", v)} />
              <Sel label="Audiens" value={p.opsi.audiens} opts={AUDIENS} onChange={(v) => setO("audiens", v)} />
              <Sel label="Nada dan emosi" value={p.opsi.tone} opts={TONE} onChange={(v) => setO("tone", v)} />
              <Sel label="Bahasa" value={p.opsi.bahasa} opts={BAHASA} onChange={(v) => setO("bahasa", v)} />
              <Sel label="Tokoh" value={p.opsi.karakter} opts={KARAKTER} onChange={(v) => setO("karakter", v)} />
              <Sel label="Gaya visual" value={p.opsi.visual} opts={VISUAL} onChange={(v) => setO("visual", v)} />
              <Txt label="Catatan tambahan (opsional)" value={p.opsi.catatan} ph="mis. jangan terlalu serius, latar kampung, tokoh seorang ibu" onChange={(v) => setO("catatan", v)} />
              <Txt label="Ajakan penutup (opsional)" value={p.opsi.penutup} ph="mis. tutup dengan ajakan follow" onChange={(v) => setO("penutup", v)} />
            </div>
            {need(!!p.topik.trim(), "Isi topik dulu untuk membuat prompt ide.",
              <PromptPanel name="prompt-ide" prompt={buildIde(p.opsi, p.topik.trim(), p.durasi)} onApply={(t) => { const ideas = parseIdeas(t); p.set({ ideas, chosen: null }); return `${ideas.length} ide diterima. Pilih satu.`; }} />)}
            <div className="grid gap-3 sm:grid-cols-2">
              {p.ideas.map((x, i) => (
                <button key={x.title} onClick={() => p.set({ chosen: i })} className={`${card} text-left ${p.chosen === i ? "ring-2 ring-orange-500" : ""}`}>
                  <b className="flex items-center gap-1">{p.chosen === i && <IconCheck size={16} className="text-orange-500" />}{x.title}</b>
                  <p className="mt-1 text-sm italic text-orange-800 dark:text-orange-300">{x.hook}</p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{x.angle}</p>
                </button>
              ))}
            </div>
            {idea && <button className={solid} onClick={() => p.set({ step: 1 })}>Lanjut ke Narasi</button>}
          </>)}

          {p.step === 1 && need(!!idea, "Pilih ide di tahap 1 dulu.", idea && (<>
            <p className={card}><b>{idea.title}</b> · {plan(p.durasi).n} scene · ±{plan(p.durasi).kata} kata</p>
            <div className={`${card} grid gap-3 sm:grid-cols-2`}>
              <Sel label="Gaya bicara narator" value={p.opsi.gaya} opts={labels(GAYA)} onChange={(v) => setO("gaya", v)} />
              <Sel label="Sudut pandang" value={p.opsi.pov} opts={POV} onChange={(v) => setO("pov", v)} />
              <p className="text-xs text-slate-500 sm:col-span-2">Gaya ini dipakai untuk menulis naskah dan untuk instruksi suara di tahap 3 (suara disarankan: {GAYA[p.opsi.gaya].voice}).</p>
            </div>
            <PromptPanel name="prompt-narasi" prompt={buildNarasi(idea, p.opsi, p.topik.trim(), p.durasi)} onApply={(t) => {
              const r = parseNarasi(t, n); p.set({ narasi: r.narasi, scenes: r.scenes }); setAudioUrl(null); void idb.del("audio-blob");
              return `${r.scenes.length} scene, gaya "${r.narasi.newStyle.name}". ${r.warnings.join(" ")}`;
            }} />
            {p.scenes.map((s: Scene, i) => (
              <div key={i} className={`${card} flex items-start gap-3 text-sm`}>
                <p className="flex-1"><b>Scene {i + 1}</b> · {s.text}</p>
                <select aria-label={`Tipe scene ${i + 1}`} value={s.tipe ?? "adegan"} onChange={(e) => setTipe(i, e.target.value)} className="rounded-lg border border-orange-200 p-1 text-xs dark:border-slate-700 dark:bg-slate-950">
                  {Object.entries(labels(TIPE)).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
            ))}
            {p.narasi && <button className={solid} onClick={() => p.set({ step: 2 })}>Lanjut ke Suara</button>}
          </>))}

          {p.step === 2 && need(p.scenes.length > 0, "Selesaikan tahap Narasi dulu.", (<>
            <div className={`${card} space-y-3`}>
              <p className="text-sm">Buat suara di <b>Google AI Studio</b> (Generate Speech): tempel gaya bicara, lalu naskah (satu baris per scene), unduh hasilnya, dan unggah di bawah. Suara yang disarankan untuk gaya "{GAYA[p.opsi.gaya].label}": <b>{GAYA[p.opsi.gaya].voice}</b>.</p>
              <div className="flex flex-wrap gap-2">
                <button className={soft} onClick={() => void navigator.clipboard.writeText(GAYA[p.opsi.gaya].tts).then(() => toast.success("Gaya bicara disalin"))}><IconCopy size={16} />Salin gaya bicara</button>
                <button className={soft} onClick={() => void navigator.clipboard.writeText(p.scenes.map((s) => s.text).join("\n")).then(() => toast.success("Naskah disalin"))}><IconCopy size={16} />Salin naskah</button>
                <a className={soft} target="_blank" rel="noreferrer" href="https://aistudio.google.com/generate-speech"><IconExternalLink size={16} />Buka AI Studio</a>
              </div>
              <label className="block text-sm font-semibold">Unggah rekaman (WAV/MP3)
                <input type="file" accept="audio/*" className="mt-1 block text-sm font-normal" onChange={(e) => { const f = e.target.files?.[0]; if (f) void onAudio(f); }} />
              </label>
              {hasWords && <p className="text-sm text-green-700 dark:text-green-400">Durasi total {p.scenes.reduce((a, s) => a + s.duration, 0).toFixed(1)} detik. Subtitle mengikuti jeda suara.</p>}
              {hasWords && <button className={soft} onClick={() => void resync()}>Samakan subtitle dengan suara</button>}
            </div>
            {hasWords && <button className={solid} onClick={() => p.set({ step: 3 })}>Lanjut ke Animasi</button>}
          </>))}

          {p.step === 3 && need(hasWords && !!p.narasi, "Selesaikan tahap Suara dulu (butuh durasi dan waktu kata).", p.narasi && (<>
            <p className={card}><b>Animasi</b> · {p.scenes.filter((s) => s.code).length}/{p.scenes.length} scene siap</p>
            {batches.map(([a, b], i) => {
              const done = p.scenes.slice(a, b).filter((s) => s.code).length;
              return (
                <div key={a} className="space-y-2">
                  <button onClick={() => setOpen(open === i ? -1 : i)} className={`${card} flex w-full items-center justify-between text-left`}>
                    <b>Scene {a + 1}–{b}</b><span className={done === b - a ? "font-bold text-green-700" : "text-slate-500"}>{done}/{b - a}</span>
                  </button>
                  {open === i && (<>
                    <PromptPanel name={`prompt-animasi-${a + 1}-${b}`} prompt={buildKode(p.narasi!, p.scenes, a, b, p.opsi.karakter)} onApply={applyCode(a, b)} />
                    <div className={`${card} space-y-2`}>
                      <b className="text-sm">Revisi satu scene (ubah tipe atau beri catatan)</b>
                      <div className="flex flex-wrap gap-1">
                        {p.scenes.slice(a, b).map((_, k) => <button key={k} className={rev === a + k ? solid : soft} onClick={() => { setRev(rev === a + k ? null : a + k); setNote(""); }}>Scene {a + k + 1}</button>)}
                      </div>
                      {rev !== null && rev >= a && rev < b && (<>
                        <Sel label="Tipe susunan" value={p.scenes[rev].tipe ?? "adegan"} opts={labels(TIPE)} onChange={(v) => setTipe(rev, v)} />
                        <Txt label="Catatan revisi (opsional)" value={note} ph="mis. lebih dramatis, tokoh lebih besar, warna lebih terang" onChange={setNote} />
                        <PromptPanel name={`revisi-scene-${rev + 1}`} prompt={buildKode(p.narasi!, p.scenes, rev, rev + 1, p.opsi.karakter, note)} onApply={applyCode(rev, rev + 1)} />
                      </>)}
                    </div>
                  </>)}
                </div>
              );
            })}
            <ExportPanel scenes={p.scenes} bg={p.narasi.background} title={p.narasi.title} />
          </>))}
        </div>
        <aside className="lg:sticky lg:top-0 lg:self-start"><Player scenes={p.scenes} bg={p.narasi?.background ?? null} audioUrl={audioUrl} /></aside>
      </div>
    </div>
  );
}
