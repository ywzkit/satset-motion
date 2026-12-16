import { useRef, useState } from "react";
import { IconMovie } from "@tabler/icons-react";
import { useProject, type Narasi, type Scene } from "@/features/project/store";
import { toast } from "@/features/toast/store";
import { idb } from "@/lib/idb";
import { exportSupported, exportVideo } from "@/features/export/exporter";

/** Export video: render frame demi frame di browser, tanpa server. */
export default function ExportPanel({ scenes, bg, title }: { scenes: Scene[]; bg: Narasi["background"]; title: string }) {
  const [prog, setProg] = useState<{ f: number; label: string } | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const sfxVol = useProject((s) => s.sfxVol), setProject = useProject((s) => s.set);
  const stop = useRef({ cancelled: false });
  const ready = scenes.length > 0 && scenes.every((s) => s.code);
  const name = `${title.replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase() || "video"}.mp4`;

  const run = async () => {
    const audio = await idb.get<Blob>("audio-blob");
    if (!audio) { toast.error("Audio belum ada. Unggah di tahap Suara."); return; }
    stop.current = { cancelled: false }; setUrl(null);
    try {
      const blob = await exportVideo(scenes, bg, audio, sfxVol, (f, label) => setProg({ f, label }), stop.current);
      const u = URL.createObjectURL(blob); setUrl(u);
      const a = document.createElement("a"); a.href = u; a.download = name; a.click();
      toast.success(`Video siap (${(blob.size / 1048576).toFixed(1)} MB)`);
    } catch (e) { toast.error((e as Error).message); }
    setProg(null);
  };

  return (
    <div className="space-y-3 rounded-xl border border-orange-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <b>Export video</b>
      {!exportSupported() && <p className="text-sm text-red-600">Browser ini belum mendukung export. Pakai Chrome atau Edge terbaru.</p>}
      {!ready && <p className="text-sm text-slate-500">Semua scene harus sudah dianimasikan ({scenes.filter((s) => s.code).length}/{scenes.length}).</p>}
      <label className="flex items-center gap-3 text-sm">Efek suara
        <input type="range" min={0} max={100} value={sfxVol} onChange={(e) => setProject({ sfxVol: +e.target.value })} className="flex-1 accent-orange-500" />
        <span className="w-8 text-right tabular-nums">{sfxVol}</span>
      </label>
      <div className="flex items-center gap-3">
        <button disabled={!ready || !exportSupported() || !!prog} onClick={() => void run()} className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-40"><IconMovie size={16} />Export MP4</button>
        {prog && <button className="text-sm underline" onClick={() => { stop.current.cancelled = true; }}>Batal</button>}
        {url && !prog && <a href={url} download={name} className="text-sm font-semibold text-orange-700 underline dark:text-orange-300">Unduh lagi</a>}
      </div>
      {prog && (<div><div className="h-2 overflow-hidden rounded bg-orange-100"><div className="h-full bg-orange-500" style={{ width: `${prog.f * 100}%` }} /></div><p className="mt-1 text-xs text-slate-500">{prog.label}</p></div>)}
    </div>
  );
}
