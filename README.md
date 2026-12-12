# CVku

Pembuat CV ATS dan surat lamaran kerja gratis berbahasa Indonesia. Semua berjalan di browser: tanpa akun, tanpa server, dan isian tersimpan di perangkat pengguna (localStorage).

**Situs:** https://rahmat24434.github.io/cvku/

## Fitur

- **Pembuat CV** dengan tiga template satu kolom (ATS, Modern, Klasik + foto), lima warna aksen, dan judul bagian bahasa Indonesia atau Inggris.
- **Pratinjau identik dengan PDF.** Satu mesin tata letak (`assets/js/engine.js`) dipakai untuk pratinjau SVG dan untuk PDF, sehingga hasil unduhan sama persis.
- **PDF teks asli** yang mudah dibaca sistem rekrutmen (ATS): font tertanam dengan peta Unicode, tautan email/LinkedIn bisa diklik, ukuran umumnya di bawah 150 KB. PDF ditulis sendiri tanpa pustaka eksternal.
- **Surat lamaran kerja** dengan kalimat yang tersusun otomatis dari isian (tetap bisa diubah), data diri dari CV, daftar lampiran, tanda tangan opsional, dan **versi email** (subjek + isi) siap salin.
- Cek kelengkapan CV, atur urutan dan sembunyikan bagian, cadangkan/pulihkan isi (.json), salin CV sebagai teks.
- Panduan: cara membuat CV ATS, contoh CV fresh graduate, contoh surat lamaran, contoh email lamaran, dan menyiapkan berkas lamaran online.
- Bisa dipakai luring setelah kunjungan pertama (service worker) dan dipasang sebagai aplikasi di HP.

## Struktur

- `_src/pages-*.html`: sumber halaman. Setiap halaman diawali `<!--page {json}-->` (path, judul, deskripsi, FAQ, skrip).
- `_src/build.py`: membangun semua `index.html`, `sitemap.xml`, `manifest.webmanifest`, dan `sw.js`. Jalankan `python3 _src/build.py` setelah mengubah sumber halaman, CSS, atau JS.
- `assets/js/engine.js`: tata letak CV dan surat, pratinjau SVG, penulis PDF.
- `assets/js/metrics.js`: tabel lebar huruf (dibuat dari file font, jangan diubah manual).
- `assets/js/contoh.js`: data contoh fiktif dan template kalimat surat lamaran.
- `assets/js/editor-cv.js`, `assets/js/editor-surat.js`: editor CV dan surat lamaran.
- `assets/fonts/cv/`: Carlito, Caladea, dan Plus Jakarta Sans (TTF untuk PDF, WOFF2 untuk pratinjau).

## Lisensi pihak ketiga

- Carlito: SIL Open Font License 1.1
- Caladea: Apache License 2.0
- Plus Jakarta Sans (Tokotype): SIL Open Font License 1.1

Dukung pengembangan lewat [Saweria](https://saweria.co/raditsalju). Situs saudara: [Alatku](https://rahmat24434.github.io/alatku/) dan [SiapCPNS](https://rahmat24434.github.io/siapcpns/).
