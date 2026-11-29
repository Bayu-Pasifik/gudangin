# TASKS — Gudang 3D Tour

Kerjakan berurutan. Centang `[x]` setelah selesai dan diuji. Jangan lompat fase.

## Fase 0 — Persiapan
- [x] Tulis daftar stasiun final (9-10) dan teks placeholder tiap stasiun
- [x] Siapkan metrik tiap stasiun (nama, satuan, nilai dasar)
- [x] Siapkan Blender + Blender MCP, uji dengan objek sederhana
- [x] Inisialisasi repo, salin `CLAUDE.md` dan folder `docs/`

## Fase 1 — Prototype modeling (M1)
- [x] Buat modul dasar: rak, palet, kardus, lantai + marka (smooth + bevel)
- [x] Buat lorong gudang sederhana sepanjang sumbu Z dengan 2 stasiun
- [x] Tambahkan Empty `station_01_dock`, `station_02_scan` sebagai titik kamera
- [x] Cek: halus (tidak kotak-kotak), di bawah 80k segitiga, export GLB + Draco
- [x] Simpan prompt Blender MCP yang berhasil di `docs/BLENDER_PROMPTS.md`

## Fase 2 — Setup proyek
- [x] Inisialisasi Vite + React + TypeScript
- [x] Pasang three, @react-three/fiber, drei, gsap, lenis
- [x] Buat `tokens.css` dari `STYLE.md`
- [x] Buat `tour.json` + tipe TypeScript sesuai PRD
- [x] Konfigurasi Draco loader

## Fase 3 — Scroll dan kamera
- [x] Container scroll panjang + satu pin utama + Lenis
- [x] `useScrollProgress` (0-1) dan master timeline GSAP (scrub)
- [x] `CameraPath` dari `CatmullRomCurve3` dengan titik dari Empty stasiun
- [x] Uji perjalanan kamera 2 stasiun: halus, tanpa lompat
- [x] Loading screen dengan progress

## Fase 4 — UI dan realtime
- [x] Hero (judul, tombol "Mulai Tur", input resi simulasi)
- [x] `StationPanel` + `MetricCard` dari `tour.json`, tampil bertahap per momen
- [x] Interface `DataSource` + simulator di `src/sim/` (counter, status, event)
- [x] Label "Data simulasi"
- [x] Progress rail/minimap + lompat ke stasiun
- [x] CTA WhatsApp dengan pesan otomatis

## Fase 5 — Model lengkap (M2)
- [x] Bangun semua stasiun: dock, scan, rak, area khusus, picking, packing, conveyor, loading
- [x] Tambah props bergerak: forklift, kardus di conveyor, truk
- [x] Pakai instancing untuk rak/kardus/palet
- [x] Export satu `warehouse.glb`, cek di bawah 4 MB
- [x] Atur rentang progress (`range`) tiap stasiun dan jeda ringan antar stasiun

## Fase 6 — Mobile dan performa (M3)
- [x] `useIsMobile` + fallback: pixel ratio 1.5, bayangan mati, gerakan ambient dikurangi
- [x] Culling area jauh berdasarkan stasiun aktif
- [ ] Uji pin + scroll panjang di Android dan iOS Safari
- [x] Fallback tanpa WebGL (versi 2D bergulir)
- [x] Hormati `prefers-reduced-motion`
- [x] Lighthouse mobile: Performance minimal 70, Accessibility minimal 90

## Fase 6b — Konten asli
- [ ] Ganti teks, angka, paket layanan, dan nomor WhatsApp dengan data asli
- [ ] Pastikan foto/logo milik sendiri atau berlisensi
- [ ] Meta SEO, Open Graph, favicon

## Fase 7 — Deploy (M4)
- [x] `vite.config.ts` dengan `base: './'`
- [ ] `.htaccess` (gzip/brotli, cache, MIME `.glb`)
- [ ] `npm run build`, upload isi `dist/` ke shared hosting
- [ ] Uji di domain asli (desktop + HP)
- [x] README singkat: cara ganti konten, model, dan sumber data

## Backlog (opsional)
- [ ] Ganti simulator dengan Google Sheets / API / WebSocket
- [ ] Mode siang/malam gudang
- [ ] Suara ambient opsional
- [ ] Formulir permintaan penawaran
- [ ] Skrip ganti tema untuk klien lain

## Catatan kerja
<!-- Claude Code: tulis ringkasan singkat tiap task selesai di sini -->
- Fase 0, repo: `PRD.md`, `STYLE.md`, `TASKS.md` dipindah ke `docs/`; git diinisialisasi (branch `main`, remote `origin` ke GitHub).
- Fase 0, konten: `src/data/tour.json` berisi 10 stasiun (hero + 9, termasuk cold) dan 17 metrik placeholder; lolos cek struktur (id/metrik unik, judul maks 4 kata). Brand, harga, nomor WA masih placeholder.
- Fase 0, Blender: Blender 5.3.0 via MCP, uji kubus bevel + smooth (108 tris) dan export GLB Draco berhasil. Status addon MCP melaporkan perlu update, eksekusi kode tetap jalan.
- Fase 1: model dibuat lewat skrip `blender/`; `warehouse.glb` 38.620 segitiga, 50 KB (Draco), 13 mesh bersama untuk 207 node; lolos `node scripts/check-glb.mjs` dan cek visual. Empty `look_NN_*` ditambah sebagai arah pandang kamera.
- Fase 2: Vite 8 + React 19 + TS 6 (TS 7 belum didukung typescript-eslint), ESLint + Prettier; `range` dan `camera` ditambah ke `tour.json`; decoder Draco lokal di `public/draco/`. `npm test`, `lint`, `build` lolos; model tampil di browser. Peringatan runtime `THREE.Clock deprecated` berasal dari library, bukan kode proyek.
- Fase 3: tinggi `1400vh` (14 layar), stage sticky, Lenis + satu ScrollTrigger (`scrub: 0.6`); kamera mengikuti kurva Empty (hero ditambah) dan melambat di tiap stasiun. Tes `tests/cameraMath.test.ts` dan cek browser (dev + preview) lolos. Stasiun 3-9 dilewati sampai dimodelkan di Fase 5.
- Fase 4: hero, panel bertahap, jeda antar stasiun, daftar event/order, rail, CTA WhatsApp, dan kartu paket; simulator ber-seed di balik `DataSource`. 11 tes lolos; cek browser 1280x720, 1366x640, 360x640 tanpa error dan panel muat. Nomor WhatsApp dan harga masih placeholder. Target build diturunkan ke Safari 15.
- Fase 5: semua area dimodelkan (cold room, picking, packing, sortir, dua dock, truk, forklift); `warehouse.glb` 74.632 segitiga, 118 KB. Instancing per zona 16 m di `src/three/instancing.ts`; forklift, paket conveyor, dan truk bergerak. 15 tes lolos dan tiap stasiun dicek di browser.
- Fase 6: HP memakai pixel ratio 1.5, tanpa bayangan, forklift diam; culling per zona; render berhenti saat tur di luar layar; fallback 2D (tanpa WebGL2 atau GLB gagal); reduced motion memotong kamera antar stasiun dengan fade. 19 tes lolos. Lighthouse mobile pada build lokal (PC dengan GPU desktop): Performance 71, Accessibility 100; ulangi di domain asli.
- Fase 6, belum selesai: uji pin dan scroll di Android serta iOS Safari asli (butuh perangkat), termasuk target 30 fps.
- Fase 7 (sebagian, atas permintaan): rilis ke GitHub Pages lewat Actions (lint, test, build, publish) di https://bayu-pasifik.github.io/gudangin/ dan README. Upload shared hosting, `.htaccess`, dan uji HP belum.
- Perbaikan setelah cek situs live: lompat rail mendarat saat kamera masih di stasiun; culling tidak lagi menyembunyikan mesh gabungan (meja packing, dinding dock keluar). 21 tes lolos.