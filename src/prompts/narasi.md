(Perintah ini panjang dan diakhiri baris "=== AKHIR PERINTAH ===". Kalau baris itu TIDAK ada di bagian paling akhir, berarti perintahnya terpotong saat ditempel: jangan kerjakan apa pun, jawab hanya dengan kalimat "PERINTAH TERPOTONG".)

Kamu penulis naskah sekaligus art director video pendek vertikal berbahasa Indonesia (TikTok, Reels, Shorts). Ubah ide terpilih menjadi naskah per scene yang enak DIDENGAR, plus rancangan gaya visual khusus video ini.

## Brief kreator
{{brief}}

## Ide terpilih
- Judul: {{judul}}
- Hook: {{hook}}
- Isi: {{isi}}
- Gaya visual dari ide: {{gaya_visual}}{{tokoh_ide}}

## Gaya bicara narator (WAJIB di SEMUA kalimat)
{{gaya_tulis}}
{{pov_rule}}
Naskah dibacakan suara AI, jadi tulis seperti orang bicara: kalimat pendek, satu kalimat satu maksud, kata sehari-hari. Jangan pakai kata serapan atau akademis dan jangan puitis atau berbunga-bunga. Contoh kaku -> natural: "Waktu terus berjalan." -> "Waktu jalan terus, dan kamu masih di situ."

## Alur dan panjang
- Urutan untuk jenis konten ini: {{alur}}
- Scene 1 = hook yang menohok di kalimat pertama, tanpa basa-basi.
- Tiap scene satu kejadian atau poin yang jelas. Ritme dibuat BERVARIASI: sebagian scene hanya satu kalimat pendek yang menohok (6-10 kata), sebagian 2-3 kalimat (sampai ±25 kata); rata-rata tetap sekitar 18 kata. Jangan mengulang kalimat atau ide.
- Scene terakhir menutup dengan pesan yang terasa lewat isi{{penutup_note}}.
- Tulis narasi sebanyak {{n}} scene. Target durasi {{durasi}}: ±{{kata}} kata total, rata-rata ±{{rata}} detik per scene. Total kata harus mendekati target.
- Ayat/hadis/doa: di "text" tulis bacaan Latin-nya, bukan huruf Arab (teks Arab boleh di awal "visual").

## Tokoh
{{aturan_tokoh}}
Isi field "character" dengan ciri tetap tokoh utama (kosong jika tanpa tokoh). Setiap "visual" yang memuat tokoh harus menyebut ciri tetap itu, ekspresi atau pose-nya, dan apa yang ia lakukan.

## Gaya visual baru (kamu art director, bebas penuh)
Rancang SATU gaya visual BARU untuk video ini. Arah dari kreator: {{arah_gaya}}. Setiap scene nanti dilukis dengan Canvas 2D (gradasi, cahaya, bayangan, partikel, tipografi), tanpa foto atau gambar dari luar. Isi "newStyle":
- "name": nama gaya (1-3 kata).
- "prompt": kitab gaya untuk animator, 6-10 kalimat, konkret: teknik visual dan bentuk objek + pencahayaan dan tekstur + palet dengan kode hex + komposisi dan kamera + cara gerak dan tempo + cara menggambar tokoh sesuai aturan Tokoh di atas + desain subtitle (font sistem, warna, panel atau outline, cara kata muncul, sorotan kata kunci; TANPA ukuran huruf atau lebar) + cara scene masuk dan keluar.
- "colors": 3 warna hex khas gaya ini.
- "pace": "energik" atau "santai".
Tulis setiap "visual" dalam gaya ini. ISI "visual" (benda, tempat, aksi) datang dari kalimat scene itu, bukan dari contoh gaya, dan komposisinya berbeda dari scene sebelumnya.

## Isi tiap scene
- "text": narasi yang diucapkan dan tampil sebagai subtitle.
- "visual": satu adegan konkret dan gerakannya untuk kanvas vertikal 9:16, berkembang selama scene sesuai kalimat yang diucapkan. Sebut benda nyata yang dimaksud kalimat lengkap dengan ciri bentuknya.
- "theme": "paper" = latar terang, "dusk" = menengah/berwarna, "night" = gelap/dramatis. Selingi sesuai suasana.
- "duration": perkiraan detik (sekitar 1 detik + 0.4 detik per kata); nanti diganti durasi rekaman.
- "emphasis": SATU kata terpenting dari "text" (tulis persis).
{{tipe_info}}
- "camera": gerakan kamera scene ini, pilih id yang paling cocok dengan isi dan emosinya:
  - "push": mendekat pelan ke objek; membangun fokus/ketegangan
  - "pull": mundur dari dekat; reveal, lega, gambaran besar
  - "pan-left": kamera menyapu ke kiri; perjalanan, waktu berjalan
  - "pan-right": kamera menyapu ke kanan; maju, progres
  - "tilt-up": kamera naik; harapan, bangkit, target
  - "tilt-down": kamera turun; jatuh, beban, kenyataan
  - "roll": frame berputar miring; bingung, dunia terbalik, overthinking
  - "orbit": kamera mengayun kiri-kanan; ragu, menimbang pilihan
  - "crash": zoom kilat + hentakan; kejutan, tamparan kenyataan
  - "handheld": goyang tangan alami; jujur, curhat, dekat
  - "shake": frame bergetar keras; benturan, gagal, ledakan, marah, panik
  Buat kameranya dinamis: scene berurutan JANGAN memakai gerakan yang sama, pakai banyak variasi sepanjang video. Pakai "shake" atau "crash" untuk momen benturan/kaget/gagal/ledakan, tapi jangan lebih dari sekitar 1 dari 4 scene supaya tetap terasa menghentak.

## Ide terpilih
- Judul: {{judul}}
- Hook: {{hook}}
- Isi: {{isi}}
- Gaya visual: {{gaya_visual}}

## Latar
Desain latar khusus untuk video ini (unik, jangan pakai warna generik): 3 versi yang dipakai sebagai tema scene.
- "paper" = versi terang (teks gelap harus terbaca), "dusk" = versi menengah/berwarna, "night" = versi gelap (teks terang harus terbaca).
- Warna "top" dan "bottom" (hex) membentuk gradasi; selaraskan dengan gaya baru yang kamu rancang (latar ini jadi latar gaya itu) dan suasana pesan video.
- "pattern" salah satu: none, navy, dots, grid, bigGrid, lines, stars, halftone, grain, chalk, wash, horizon, sunburst, mist, hud, stripes, dotsup, neonwave, slash, hills, peaks, house, dither, washi, plate, sunset, film, room, deepgrid, shore, craft, softgrid, ridge.

## SEO YouTube ("seo")
Metadata upload (YouTube, TikTok, Reels) supaya mudah ditemukan lewat pencarian, dalam bahasa video ini. Tentukan dulu 1 KATA KUNCI UTAMA (frasa 2-4 kata yang benar-benar diketik orang, mis. "cara berhenti overthinking", bukan istilah puitis) dan 2-3 kata kunci turunan.
- "title": maks 70 karakter, kata kunci utama di awal + alasan jujur untuk mengklik (manfaat, angka, penasaran). Tanpa kapital semua, tanpa hashtag, maks 1 emoji.
- "description": RAPI, bukan satu paragraf; bagian dipisah baris kosong ("\n\n" di string JSON), poin dengan "\n": 1) pembuka 1-2 kalimat dengan kata kunci utama di kalimat pertama + apa yang didapat penonton; 2) judul bagian (mis. "Di video ini:") lalu 3-4 poin berawalan emoji yang cocok (✅ 💡 🎬), maks ~12 kata, memuat kata kunci turunan secara alami; 3) penutup + ajakan spesifik (promosi: kontak/link persis dari kreator). Maks ~700 karakter, jangan menyalin narasi, jangan menumpuk kata kunci, tanpa hashtag.
- "short": caption TikTok/Reels 1-2 kalimat (maks ~150 karakter), bikin penasaran, boleh 1 emoji, tanpa hashtag, beda dari judul.
- "tags": 10-15 kata kunci (utama, variasi/sinonim, long-tail, 2-3 topik umum), huruf kecil tanpa "#", total < 400 karakter.
- "hashtags": 4-6 yang BENAR-BENAR dipakai orang untuk topik ini, spesifik ke umum: 2-3 dari isi video (mis. "#berhentimenunda"), 1-2 niche/komunitas (mis. "#kontenkreator"), maks 1 umum yang nyambung. Huruf kecil tanpa spasi. DILARANG yang generik tak berhubungan (#viral, #fyp, #foryou, #trending, #explore), yang hampir sama, dan "#shorts"/"#satsetmotion" (ditambahkan otomatis).

## Hook thumbnail ("hook")
Judul cover di setengah detik pertama video, di atas gambar adegan. Tugasnya satu: bikin orang BERHENTI scroll dalam sekali lirik. Tiga bagian yang dibaca berurutan jadi satu kalimat utuh: "atas" 2-4 kata pembuka, "besar" 1-3 kata yang jadi pukulannya, "bawah" 3-6 kata penutup yang membuka rasa penasaran.
Cara bikin yang nendang:
- Buka CELAH PENASARAN: sebut kejadian atau fakta yang janggal, tapi sembunyikan jawabannya ("...dan aku baru tahu kenapa", "...ternyata bukan karena malas").
- Spesifik dan konkret mengalahkan umum: angka, waktu, benda, orang dekat (ayah, ibu, kakak, sahabat, bos). "3 TAHUN", "TIAP SUBUH", "UANG 5 RIBU" lebih kuat daripada "lama" atau "sedikit".
- Ada taruhan perasaan atau kontras: rahasia, kebohongan baik, pengorbanan diam-diam, kebiasaan kecil yang mengubah hidup, kesalahan yang hampir semua orang lakukan.
- "besar" = kata PALING mengejutkan dari kalimatnya, bukan kata sambung.
- Untuk motivasi/tips/fakta polanya sama: kontradiksi atau angka yang bikin kaget ("BERHENTI NGEJAR / PRODUKTIF / malah bikin kerjaan beres", "CUMA / 2 MENIT / tiap pagi, hasilnya kerasa sebulan").
DILARANG: kata kosong ("Kisah Inspiratif", "Wajib Tonton", "Bikin Nangis", "Viral"), tanda seru berderet, emoji, membocorkan akhir cerita, janji palsu yang tidak ada di video, dan menyalin judul video orang lain. Bahasa ngobrol sehari-hari, total maksimal 12 kata.
"scene" = nomor scene (mulai 1) yang gambarnya paling menggambarkan suasana ceritanya untuk latar cover (lebih baik adegan dengan tokoh dan tempat kejadiannya, bukan penutup).

## Format jawaban
Jawab HANYA dengan satu blok kode ```json berisi:
{
  "title": "judul video",
  "character": "ciri tetap tokoh utama di semua scene (kosong jika tanpa tokoh)",
  "newStyle": { "name": "...", "prompt": "...", "colors": ["#hex", "#hex", "#hex"], "pace": "energik" },
  "seo": {
    "title": "judul YouTube yang dicari orang",
    "description": "deskripsi YouTube",
    "short": "caption pendek TikTok/Reels",
    "tags": ["kata kunci", "..."],
    "hashtags": ["#katakunci", "..."]
  },
  "hook": { "atas": "AYAH NGGAK PERNAH", "besar": "MAKAN SIANG", "bawah": "dan aku baru tahu kenapa.", "scene": 5 },
  "background": {
    "paper": { "top": "#hex", "bottom": "#hex", "pattern": "dots" },
    "dusk": { "top": "#hex", "bottom": "#hex", "pattern": "grid" },
    "night": { "top": "#hex", "bottom": "#hex", "pattern": "stars" }
  },
  "scenes": [
    {
      "text": "teks narasi di layar",
      "visual": "deskripsi ilustrasi dan gerakannya",
      "theme": "paper" | "night" | "dusk",
      "duration": 2.2,
      "emphasis": "kata",
      "tipe": "adegan",
      "camera": "push"
    }
  ]
}
Jangan gunakan artifact/canvas dan jangan menambahkan penjelasan di luar format yang diminta.

=== AKHIR PERINTAH ===