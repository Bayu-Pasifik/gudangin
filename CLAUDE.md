# CLAUDE.md — Gudang 3D Tour

Landing page tur gudang 3D dengan scroll panjang: kamera berjalan dari pintu masuk gudang sampai barang dikirim, dengan panel angka bernuansa realtime.
Baca juga: `docs/PRD.md`, `docs/STYLE.md`, `docs/TASKS.md`. Kerjakan task sesuai urutan di `TASKS.md`.

## Stack
- Vite + React + TypeScript
- three, @react-three/fiber, @react-three/drei
- GSAP + ScrollTrigger, Lenis untuk smooth scroll
- Tanpa backend di v1. Konten dari `src/data/tour.json`, angka "realtime" dari simulator lokal (`src/sim/`)
- Output: build statis (`npm run build` -> `dist/`) yang bisa di-upload ke shared hosting

## Struktur folder
```
public/
  models/          # warehouse.glb (satu scene utuh) + props kecil bila perlu
  draco/           # decoder Draco
  .htaccess
src/
  data/tour.json   # daftar stasiun: kamera, teks, metrik
  sim/             # simulator realtime (timer, random walk, event)
  components/      # Hero, StationPanel, MetricCard, Minimap, CTA
  three/           # Scene, CameraPath, WarehouseModel, Forklift, Conveyor
  hooks/           # useScrollProgress, useStation, useIsMobile
  styles/tokens.css
docs/              # PRD, STYLE, TASKS
```

## Aturan umum
- Semua teks, angka awal, dan kontak ada di `tour.json`. Jangan hardcode di komponen.
- Satu komponen satu tanggung jawab, file di bawah 200 baris.
- TypeScript strict, tidak ada `any` tanpa komentar alasan.
- Setiap task harus lolos `npm run build` tanpa warning.
- Setelah selesai satu task, centang di `docs/TASKS.md` dan tulis ringkasan 1-2 baris di "Catatan kerja".

## Aturan scroll panjang
- Total panjang halaman 12-16 layar tinggi di desktop. Atur lewat satu container tinggi (mis. `height: 1400vh`) dengan scene `position: sticky` / pinned.
- Hanya **satu** pin utama untuk seluruh tur. Jangan membuat banyak pin bersarang (rawan bug di iOS Safari).
- Satu **GSAP master timeline** di-scrub oleh scroll (`scrub: 0.6`). Semua gerakan kamera, objek, dan panel terdaftar di timeline itu.
- Kamera bergerak sepanjang `CatmullRomCurve3` (jalur mulus) memakai progress 0-1. Setiap stasiun adalah rentang progress (`from`, `to`) di `tour.json`.
- Tiap stasiun punya 3-4 momen: masuk, detail, metrik, keluar. Jangan menaruh seluruh teks stasiun dalam satu momen.
- Sisipkan jeda ringan antar stasiun (angka naik, kutipan singkat) agar scroll tidak terasa kosong.
- Tambahkan minimap/progress rail agar pengunjung tahu posisi dan bisa lompat ke stasiun tertentu.
- Hormati `prefers-reduced-motion`: ganti kamera berjalan dengan transisi fade antar stasiun.

## Aturan "realtime"
- v1 memakai simulator di `src/sim/`: counter naik per detik, status paket bergilir, event acak ringan (scan, loading, alert). Semua dari seed dan timer, bukan `Math.random()` liar.
- Simulator diisolasi di belakang interface `DataSource` (`subscribe(cb)`), sehingga nanti bisa diganti Google Sheets / API / WebSocket tanpa mengubah komponen.
- Update UI maksimal 1 kali per detik. Jangan memicu re-render seluruh scene.
- Beri label kecil "Data simulasi" selama sumber data masih palsu.

## Aturan 3D / performa
- Satu scene gudang utuh (satu GLB), bukan banyak file kecil. Pakai instancing untuk rak, kardus, dan palet yang berulang.
- Jangan membuat geometry/material di render loop. Dispose saat unmount.
- Pixel ratio maksimal 2 (desktop) dan 1.5 (mobile). Bayangan lembut hanya pada objek utama, mati di mobile.
- Culling: sembunyikan area yang jauh dari kamera (berdasarkan progress stasiun).
- Loading screen dengan progress sampai GLB siap.
- Target: 60 fps desktop, minimal 30 fps di HP menengah.

## Aturan modeling Blender (untuk prompt Blender MCP)
- Semua mesh **Shade Smooth**; tepi tajam pakai Shade Auto Smooth / *Smooth by Angle* (30-40 derajat). Tambahkan **Bevel** kecil pada rak, kardus, dan palet agar tepinya menangkap cahaya.
- Gaya low-poly stylized, palet sesuai `STYLE.md`, tanpa texture besar.
- Bangun modular: modul rak, palet, kardus, conveyor, forklift, pintu dock, dibuat satu kali lalu diduplikasi sebagai linked duplicate / instance.
- Layout gudang berupa jalur utama memanjang (sumbu Z) agar mudah diikuti kamera. Tandai titik stasiun dengan Empty bernama `station_01_dock`, `station_02_scan`, dan seterusnya.
- Origin, scale 1, rotasi 0, semua transform di-apply. Penamaan tanpa spasi (`rack_a_01`, `conveyor_main`, `forklift_01`).
- Batas: di bawah 80.000 segitiga untuk seluruh scene, GLB di bawah 4 MB (Draco).
- Export GLB: Draco aktif, apply modifiers, tanpa kamera dan lampu bawaan. Normals tidak dikompres agresif.
- Di Three.js pastikan `material.flatShading = false`.

## Deploy ke shared hosting
- `base: './'` di `vite.config.ts`.
- Upload isi `dist/` ke `public_html/`.
- `.htaccess`: gzip/brotli, cache untuk `.glb`/`.js`/`.css`, MIME `.glb` = `model/gltf-binary`.

## Cara bekerja dengan saya
- Jelaskan rencana singkat sebelum mengubah banyak file.
- Jika ragu (posisi kamera, copy teks, angka), tanyakan satu pertanyaan, jangan menebak diam-diam.
- Jangan menambah dependency tanpa alasan; sebutkan dampak ukuran bundle.
