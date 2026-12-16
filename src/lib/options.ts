import coach from "@/prompts/gaya-bicara.txt?raw";

export interface Opsi { jenis: string; audiens: string; tone: string; bahasa: string; karakter: string; visual: string; catatan: string; penutup: string; gaya: string; pov: string }
export const DEFAULT_OPSI: Opsi = { jenis: "cerita", audiens: "Umum", tone: "Hangat", bahasa: "Santai (sehari-hari)", karakter: "wajah", visual: "Biar Claude yang rancang", catatan: "", penutup: "", gaya: "pendongeng", pov: "ketiga" };

export const JENIS: Record<string, { label: string; ide: string; alur: string }> = {
  cerita: { label: "Cerita / kisah", ide: "SATU kisah pendek utuh: tokoh jelas (sebut perannya), satu keinginan, satu konflik, titik balik atau twist, dan pesan yang terasa lewat kejadiannya.", alur: "hook -> latar dan tokoh -> masalah memuncak -> titik balik -> akhir -> pesan." },
  motivasi: { label: "Motivasi", ide: "SATU pesan semangat yang dibuktikan lewat situasi nyata yang dekat dengan penonton, bukan ceramah. Ada kejadian, ada sudut pandang baru, dan satu ajakan kecil yang bisa langsung dilakukan.", alur: "hook -> situasi yang dirasakan penonton -> sudut pandang baru -> contoh kejadian -> ajakan kecil." },
  tips: { label: "Tips / edukasi", ide: "SATU masalah sehari-hari dengan 3 langkah atau tips konkret yang bisa langsung dipraktikkan, lengkap dengan contoh benda atau angka.", alur: "hook -> masalahnya -> tips 1, 2, 3 (masing-masing ada contoh) -> hasil -> ajakan mencoba." },
  fakta: { label: "Fakta menarik", ide: "SATU fakta mengejutkan yang benar dan bisa dicek, dijelaskan sederhana: apa faktanya, kenapa bisa begitu, dan apa artinya buat penonton.", alur: "hook (fakta janggal) -> penjelasan kenapa -> bukti atau contoh -> artinya buat kita." },
  komedi: { label: "Komedi / relatable", ide: "SATU situasi lucu yang relatable: pancingan, eskalasi, dan punchline di akhir. Lucu tanpa merendahkan suku, agama, atau fisik orang.", alur: "hook -> pancingan -> eskalasi -> punchline -> tutup singkat." },
};
export const AUDIENS = ["Umum", "Remaja", "Dewasa muda", "Orang tua / keluarga", "Anak-anak"];
export const TONE = ["Hangat", "Haru", "Semangat", "Jenaka", "Tegang / misteri", "Reflektif"];
export const BAHASA = ["Santai (sehari-hari)", "Gaul anak muda", "Semi formal"];
export const KARAKTER: Record<string, string> = { wajah: "Tokoh dengan wajah ekspresif", faceless: "Tokoh tanpa wajah (faceless)", tanpa: "Tanpa tokoh (benda & pemandangan)", bebas: "Biar Claude yang pilih" };
export const VISUAL = ["Biar Claude yang rancang", "Kartun 2D tebal", "Cut-out kertas", "Cat air", "Kaca patri", "Neon glow", "Flat vektor bersih", "Komik / halftone", "Stop-motion tanah liat", "Isometrik 3D"];
export const POV: Record<string, string> = { ketiga: "Orang ketiga (dia / nama tokoh)", pertama: 'Orang pertama ("aku")', kamu: 'Bicara ke penonton ("kamu")' };
export const POV_RULE: Record<string, string> = { ketiga: "Sudut pandang orang ketiga: ceritakan tokoh sebagai \"dia\" atau lewat namanya.", pertama: 'Sudut pandang orang pertama: narator bicara sebagai "aku".', kamu: 'Narator bicara langsung ke penonton dengan "kamu".' };

export const TOKOH_RULE: Record<string, string> = {
  wajah: "Video ini memakai TOKOH dengan WAJAH ekspresif (mata, alis, mulut yang berubah mengikuti emosi). Tentukan tokoh utama (peran, usia, pakaian khas, ciri unik seperti warna atau aksesori) dan pertahankan ciri yang SAMA di semua scene.",
  faceless: "Video ini memakai tokoh TANPA wajah (kepala polos tanpa mata, hidung, mulut). Emosi lewat pose, gerak, cahaya, dan warna. Tentukan ciri tetap tokoh utama (pakaian, warna, bentuk) dan pakai yang SAMA di semua scene.",
  tanpa: "Jangan menampilkan manusia atau tokoh. Sampaikan lewat benda nyata, simbol, dan pemandangan.",
  bebas: "Kamu yang menentukan: pakai tokoh jika ceritanya membutuhkan (dengan ciri tetap yang sama di semua scene), atau benda dan simbol jika lebih kuat.",
};
export const ORANG: Record<string, string> = {
  wajah: "## Orang (tokoh dengan wajah)\nTokoh BOLEH dan sebaiknya punya wajah sederhana yang ekspresif sesuai gaya video: mata, alis, dan mulut berubah mengikuti emosi (senang, kaget, sedih, panik, lega), plus kedip dan napas kecil supaya hidup. Rancang tokoh sekali (proporsi, pakaian, warna ciri) dan gambar dengan ciri yang SAMA di semua scene. Emosi juga lewat pose dan gerak tubuh. Jangan pakai tokoh, merek, atau orang terkenal yang berhak cipta.",
  faceless: "## Orang (WAJIB FACELESS)\nSetiap orang/tokoh SELALU tanpa wajah: kepala polos tanpa mata, alis, hidung, mulut, atau ekspresi. Emosi lewat pose, gerak tubuh, cahaya, dan warna. Rancang tokoh sekali dan pakai ciri yang SAMA di semua scene.",
  tanpa: "## Orang\nJangan menggambar manusia atau tokoh. Pakai benda nyata, simbol, dan pemandangan.",
  bebas: "## Orang\nKamu yang memutuskan: tokoh boleh dengan atau tanpa wajah sesuai gaya video. Kalau ada tokoh, rancang sekali dan pakai ciri yang SAMA di semua scene. Jangan pakai tokoh, merek, atau orang terkenal yang berhak cipta.",
};

/** Gaya bicara: cara menulis naskah + instruksi untuk TTS (AI Studio) + saran suara Gemini. */
export const GAYA: Record<string, { label: string; tulis: string; tts: string; voice: string }> = {
  coach: { label: "Coach motivasi (tegas, berenergi)", voice: "Charon", tts: coach.trim(), tulis: "Seperti coach motivasi: kalimat pendek dan tegas, tempo cepat, kata kunci ditekan, ada ajakan langsung ke penonton. Hindari bertele-tele." },
  pendongeng: { label: "Pendongeng hangat", voice: "Algieba", tts: "Bacakan dalam bahasa Indonesia dengan suara hangat dan pelan seperti pendongeng sebelum tidur. Tempo santai, nada naik turun lembut, tekan kata penting dengan halus. Beri jeda hening sekitar setengah detik di setiap pergantian baris; di koma cukup jeda sangat singkat.", tulis: "Seperti pendongeng: kalimat mengalir pelan, ada gambaran suasana, kata-kata hangat dan sederhana, boleh ada kalimat 'dan begitulah...' seperlunya." },
  teman: { label: "Teman ngobrol (santai)", voice: "Puck", tts: "Bacakan dalam bahasa Indonesia dengan suara santai seperti teman yang lagi cerita di warung kopi. Natural, sedikit tertawa kecil bila lucu, tempo sedang, tidak terdengar seperti membaca. Beri jeda hening sekitar setengah detik di setiap pergantian baris.", tulis: "Seperti teman lagi cerita: kata sehari-hari, boleh 'nih', 'tuh', 'ya kan', kalimat pendek, ada pertanyaan ke penonton. Tidak menggurui." },
  sinematik: { label: "Dramatis sinematik", voice: "Fenrir", tts: "Bacakan dalam bahasa Indonesia dengan suara dalam dan dramatis seperti narator film dokumenter. Tempo lambat di bagian genting, tegas di puncak, jeda hening yang terasa. Beri jeda sekitar setengah detik di setiap pergantian baris.", tulis: "Seperti narator film: kalimat pendek yang menekan, ada jeda dramatis (titik, bukan koma), gambaran visual kuat, tanpa kata gaul." },
  jenaka: { label: "Jenaka ceplas-ceplos", voice: "Zephyr", tts: "Bacakan dalam bahasa Indonesia dengan suara ceria dan jenaka, ekspresif, tempo cepat, nada naik di punchline, jeda tepat sebelum kejutan. Beri jeda hening sekitar setengah detik di setiap pergantian baris.", tulis: "Seperti komika santai: setup singkat, eskalasi, lalu punchline di kalimat terakhir scene. Kata gaul secukupnya, tidak alay." },
  tenang: { label: "Tenang reflektif", voice: "Kore", tts: "Bacakan dalam bahasa Indonesia dengan suara tenang, lembut, dan jernih seperti seseorang yang sedang merenung. Tempo pelan, napas terdengar wajar, tanpa menekan berlebihan. Beri jeda hening sekitar setengah detik di setiap pergantian baris.", tulis: "Seperti orang merenung: kalimat pendek dan jernih, tidak menggurui, ada ruang untuk berpikir, penutup lembut." },
  host: { label: "Host fakta cepat", voice: "Puck", tts: "Bacakan dalam bahasa Indonesia seperti host konten edukasi: jelas, cerdas, tempo cepat tapi rapi, penekanan di angka dan fakta kunci. Beri jeda hening sekitar setengah detik di setiap pergantian baris.", tulis: "Seperti host edukasi: langsung ke inti, sebut angka atau fakta spesifik, urutan jelas (pertama, kedua), tanpa basa-basi." },
};
export const labels = (o: Record<string, { label: string }>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.label]));

/** Tipe susunan layar per scene: bikin antar scene beragam, bukan satu layout yang diulang. */
export const TIPE: Record<string, { label: string; arahan: string }> = {
  adegan: { label: "Adegan tokoh", arahan: "adegan lengkap: tokoh beraksi di tempatnya, latar berlapis (depan, tengah, belakang)." },
  closeup: { label: "Close-up", arahan: "satu objek, tangan, atau wajah memenuhi layar dengan detail besar; gerak kecil tapi halus." },
  teks: { label: "Teks besar", arahan: "kata atau frasa kunci jadi tipografi raksasa yang bergerak (masuk, menghentak, pecah); ilustrasi hanya pendukung." },
  split: { label: "Layar terbelah / kontras", arahan: "dua panel berdampingan atau atas-bawah yang dibandingkan (sebelum/sesudah, harapan/kenyataan)." },
  daftar: { label: "Daftar / langkah", arahan: "poin atau langkah muncul satu per satu dengan ikon atau nomor; tiap poin pendek." },
  angka: { label: "Angka / fakta", arahan: "satu angka atau fakta besar dihitung naik atau muncul menghentak, dengan label singkat dan grafik sederhana." },
  dialog: { label: "Dialog", arahan: "dua tokoh berhadapan dengan balon ucapan dan reaksi bergantian; ekspresi wajah jadi fokus." },
  kutipan: { label: "Kutipan / pesan", arahan: "satu kalimat pesan besar di tengah, latar tenang dengan efek cahaya; momen jeda." },
  diagram: { label: "Diagram / alur", arahan: "alur sebab-akibat, garis waktu, atau peta sederhana yang tergambar bertahap." },
};
export const TIPE_SARAN: Record<string, string> = {
  cerita: "adegan, closeup, dialog, kutipan", motivasi: "adegan, closeup, teks, split, kutipan",
  tips: "daftar, teks, split, diagram, closeup", fakta: "angka, diagram, teks, closeup, split", komedi: "dialog, adegan, closeup, teks, split",
};
