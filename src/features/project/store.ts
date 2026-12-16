import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_OPSI, type Opsi } from "@/lib/options";

export type Theme = "paper" | "dusk" | "night";
export interface Word { text: string; at: number; end: number; key: boolean }
export interface Scene { text: string; visual: string; theme: Theme; duration: number; emphasis: string; camera: string; tipe?: string; words?: Word[]; code?: string }
export interface Idea { title: string; hook: string; angle: string; visualStyle: string; tokoh?: string }
export interface Narasi {
  title: string; character?: string;
  newStyle: { name: string; prompt: string; colors: string[]; pace: string };
  seo: { title?: string; description?: string; short?: string; tags?: string[]; hashtags?: string[] };
  hook: { atas: string; besar: string; bawah: string; scene: number };
  background: Record<Theme, { top: string; bottom: string; pattern: string }>;
}
interface P {
  opsi: Opsi; sfxVol: number; step: number; topik: string; durasi: number; ideas: Idea[]; chosen: number | null;
  narasi: Narasi | null; scenes: Scene[];
  set: (p: Partial<P>) => void; reset: () => void;
}
const init = { opsi: DEFAULT_OPSI, sfxVol: 60, step: 0, topik: "", durasi: 60, ideas: [], chosen: null, narasi: null, scenes: [] };
export const useProject = create<P>()(
  persist((set) => ({ ...init, set: (p) => set(p), reset: () => set(init) }), { name: "satset-project" }),
);
