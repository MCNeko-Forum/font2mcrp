# Generator Resource Pack Font Minecraft

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | **Bahasa Indonesia** | [Deutsch](README_DE.md)

Generator resource pack font Minecraft murni frontend: unggah berkas font di browser, isi parameternya, lalu ekspor resource pack font (`.zip` / `.mcpack`) yang siap dipakai di Java Edition atau Bedrock Edition dengan sekali klik. Tidak perlu memasang apa pun, dan font Anda tidak pernah diunggah ke server.

## Fitur

- **Dua mode** — Beralih antara "Java Edition 1.13+" (penyedia ttf) dan "Java Edition 1.13- / Bedrock Edition" (font bitmap) lewat tab di atas — semuanya dalam satu halaman.
- **Berbagai format font** — Mendukung ttf, otf, woff, dan woff2; woff/woff2 dikonversi otomatis ke ttf, dan otf untuk Java 1.20.5+ juga dikonversi otomatis ke ttf.
- **Dukungan semua versi** — Versi game tersedia dari 1.13 hingga 26.3, otomatis menuliskan `pack.mcmeta` yang sesuai (1.21.9+ memakai format baru `min_format`/`max_format`, versi lama memakai `pack_format` + `supported_formats`), sehingga tidak muncul peringatan "rusak / tidak kompatibel".
- **Ikon pack otomatis** — Jika tidak ada ikon yang diunggah, ikon digambar dengan font yang diunggah sebagai teks hitam di atas latar putih mengikuti "nama pack → nama font" (baris pertama nama, baris kedua "Font Pack"), dan diperbarui secara real-time saat parameter berubah. Anda juga dapat mengklik atau menyeret gambar apa pun untuk menyesuaikannya (otomatis dikonversi ke PNG).
- **Nama dan deskripsi pack yang dapat disesuaikan** — Sesuaikan nama berkas unduhan (juga dipakai sebagai nama pack dalam game untuk Bedrock Edition) dan deskripsi resource pack.
- **Ekspor mode bitmap** — Menggambar 256 halaman karakter: Java Edition sebelum 1.13 menghasilkan `unicode_page_*.png` + `glyph_sizes.bin`, sedangkan Bedrock Edition menghasilkan `glyph_XX.png` + `manifest.json` (`.mcpack`).
- **12 bahasa UI** — Tionghoa Sederhana, Tionghoa meme, Tionghoa Tradisional, Kanton, Aksara klasik, Jepang, Korea, English, Русский, Bahasa Indonesia, Deutsch, dll., dengan penggantian instan.
- **Progres pembuatan dan pembatalan** — Konversi dan pengemasan menampilkan progres serta nomor kode poin/halaman pada tombol, dan dapat dibatalkan setelah konfirmasi.

## Cara penggunaan

1. Buka halaman di browser (perlu lingkungan https atau localhost).
2. Pilih mode keluaran:
   - "Java Edition 1.13+": untuk Java Edition 1.13 ke atas;
   - "Java Edition 1.13- / Bedrock Edition": untuk Java Edition sebelum 1.13; pilih "Bedrock Edition" di panel untuk mengekspor `.mcpack`.
3. Seret berkas font ke area unggah, atau klik area unggah untuk memilih berkas.
4. Isi parameter sesuai kebutuhan (versi game, offset, ukuran, resolusi, dll.), dan sesuaikan nama pack, deskripsi, serta ikon pack.
5. Klik "Buat sekarang!" dan tunggu hingga progres selesai; resource pack akan diunduh otomatis.
6. Pasang di game:
   - Java Edition: letakkan `.zip` ke `.minecraft/resourcepacks` dan aktifkan di "Opsi → Resource Pack";
   - Bedrock Edition: klik dua kali `.mcpack` untuk mengimpor, atau aktifkan di "Pengaturan → Sumber Daya Global" dalam game.

## Pengembangan lokal

```powershell
npm install
npm run dev   # Menjalankan https://localhost:9665 dan http://localhost:9664 (HTTP dialihkan ke HTTPS berdasarkan nama host)
```

HTTPS lokal memerlukan sertifikat, yang secara default dibaca dari:

```text
D:/mkcert/localhost.pem
D:/mkcert/localhost-key.pem
```

Buka `https://localhost:9665/` di browser (pada kunjungan pertama perlu mempercayai sertifikat lokal). Jika sertifikat tidak ada, server otomatis beralih ke HTTP saja; gunakan <http://localhost:9664/>. Proyek ini juga dapat di-deploy langsung ke server statis mana pun tanpa runtime Node.

## Teknologi

- [MDUI 2](https://www.mdui.org/) — pustaka komponen Material Design 3 (CDN)
- [JSZip](https://stuk.github.io/jszip/) + [FileSaver.js](https://github.com/eligrey/FileSaver.js) — dihosting secara lokal, menangani pengemasan dan pengunduhan
- wawoff2 (WASM) + fonteditor-core — mendekompresi woff/woff2 dan mengonversi otf→ttf di Web Worker (dimuat dari CDN)
- HTML + CSS + ES Module native, tanpa langkah build; baseline browser Chrome 85+ / Firefox 79+ / Safari 14.1+

## Tautan terkait

- Proyek referensi: FontCraft (karya devbobcorn) <https://codepen.io/devbobcorn/full/YzZMZvV>
- Penggunaan online: <https://www.mcneko.com/tools/fontpack>

## Lisensi

Proyek ini dilisensikan di bawah [MIT License](../LICENSE).
