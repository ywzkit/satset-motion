import { ArrayBufferTarget, Muxer } from "mp4-muxer";
import type { Narasi, Scene } from "@/features/project/store";
import { compileAll, renderAt } from "@/lib/render";
import { collectSfx, playSfx } from "@/lib/sfx";

const W = 720, H = 1280, FPS = 30, SR = 48000;
export const exportSupported = () => typeof VideoEncoder !== "undefined" && typeof AudioEncoder !== "undefined";
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

/** Render semua frame secara deterministik lalu susun MP4 (H.264 + AAC/Opus). */
export async function exportVideo(scenes: Scene[], bg: Narasi["background"], audio: Blob, sfxVol: number, onProgress: (f: number, label: string) => void, signal: { cancelled: boolean }): Promise<Blob> {
  const total = scenes.reduce((a, s) => a + s.duration, 0);
  const frames = Math.round(total * FPS);
  const aac = (await AudioEncoder.isConfigSupported({ codec: "mp4a.40.2", sampleRate: SR, numberOfChannels: 1, bitrate: 128000 })).supported;
  const acodec = aac ? "mp4a.40.2" : "opus";
  const muxer = new Muxer({ target: new ArrayBufferTarget(), fastStart: "in-memory", video: { codec: "avc", width: W, height: H }, audio: { codec: aac ? "aac" : "opus", numberOfChannels: 1, sampleRate: SR } });

  // Audio: decode, resample ke 48 kHz mono, panjang pas total video
  onProgress(0, "Menyiapkan audio");
  const ac = new AudioContext();
  const dec = await ac.decodeAudioData(await audio.arrayBuffer());
  void ac.close();
  const len = Math.ceil(total * SR), off = new OfflineAudioContext(1, len, SR), src = off.createBufferSource();
  const comp = off.createDynamicsCompressor(), sg = off.createGain();
  comp.connect(off.destination); sg.gain.value = sfxVol / 100; sg.connect(comp);
  src.buffer = dec; src.connect(comp); src.start(0);
  if (sfxVol > 0) for (const c of collectSfx(scenes)) playSfx(off, sg, c, c.time);
  const pcm = (await off.startRendering()).getChannelData(0);
  const aenc = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: (e) => { throw e; } });
  aenc.configure({ codec: acodec, sampleRate: SR, numberOfChannels: 1, bitrate: 128000 });
  for (let o = 0; o < len; o += SR) {
    const n = Math.min(SR, len - o), d = new AudioData({ format: "f32-planar", sampleRate: SR, numberOfFrames: n, numberOfChannels: 1, timestamp: Math.round((o / SR) * 1e6), data: pcm.slice(o, o + n) });
    aenc.encode(d); d.close();
  }
  await aenc.flush();

  // Video
  let verr: Error | null = null;
  const venc = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: (e) => { verr = e; } });
  venc.configure({ codec: "avc1.640028", width: W, height: H, bitrate: 4_000_000, framerate: FPS });
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d")!, fns = compileAll(scenes);
  for (let i = 0; i < frames; i++) {
    if (signal.cancelled) throw new Error("Export dibatalkan");
    if (verr) throw verr;
    renderAt(ctx, scenes, fns, bg, i / FPS);
    const f = new VideoFrame(cv, { timestamp: Math.round((i * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
    venc.encode(f, { keyFrame: i % 60 === 0 }); f.close();
    while (venc.encodeQueueSize > 8) await tick();
    if (i % 10 === 0) { onProgress(i / frames, `Render frame ${i}/${frames}`); await tick(); }
  }
  await venc.flush();
  muxer.finalize();
  onProgress(1, "Selesai");
  return new Blob([(muxer.target as ArrayBufferTarget).buffer], { type: "video/mp4" });
}
