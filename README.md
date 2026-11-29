# Gudangin — Tur Gudang 3D

Landing page satu halaman untuk jasa gudang dan fulfillment. Pengunjung scroll sambil "berjalan" di dalam gudang 3D, dari dock bongkar muat sampai truk berangkat, dengan panel metrik yang bergerak dan CTA WhatsApp.

**Demo:** https://bayu-pasifik.github.io/gudangin/

[![Deploy to GitHub Pages](https://github.com/Bayu-Pasifik/gudangin/actions/workflows/deploy.yml/badge.svg)](https://github.com/Bayu-Pasifik/gudangin/actions/workflows/deploy.yml)

![Hero: pintu dock gudang dengan panel judul](docs/images/hero.jpg)

| Scan dan inspeksi | Packing |
|---|---|
| ![Stasiun scan](docs/images/scan.jpg) | ![Stasiun packing](docs/images/packing.jpg) |

![Ringkasan: seluruh gudang dilihat dari atas](docs/images/summary.jpg)

> Semua angka di demo adalah **data simulasi**. Nama brand, harga paket, nomor WhatsApp, dan teks masih placeholder, sehingga tombol WhatsApp belum terhubung ke nomor asli.

## Fitur

- Tur scroll 14 layar dengan satu pin dan satu master timeline GSAP.
- Kamera berjalan di jalur kurva melewati 10 stasiun: hero, dock, scan, rak, ruang pendingin, picking, packing, sortir, loading, dan ringkasan.
- Panel stasiun yang muncul bertahap, metrik yang berubah tiap detik, daftar order dan aktivitas.
- Progress rail untuk melompat ke stasiun, cek resi contoh, kartu paket layanan, CTA WhatsApp.
- Pengaturan ringan untuk HP, penghormatan pada `prefers-reduced-motion`, dan versi 2D bila WebGL 2 tidak tersedia atau model gagal dimuat.

## Teknologi

Vite, React, TypeScript, three.js dengan @react-three/fiber dan drei, GSAP ScrollTrigger, Lenis. Tanpa backend; hasil build berupa file statis. Model dibuat di Blender lewat skrip Python.

## Menjalankan

Butuh Node.js 22.18 atau lebih baru (tes menjalankan file TypeScript langsung lewat Node).

```bash
npm install
npm run dev
```

Untuk membuka dari HP di jaringan Wi-Fi yang sama:

```bash
npm run dev -- --host
```

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | Cek tipe lalu build ke `dist/` |
| `npm run preview` | Menjalankan hasil build secara lokal |
| `npm test` | Cek `tour.json`, cek GLB, dan unit test |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |

## Struktur folder

```
blender/        skrip pembuat model gudang
docs/           PRD, panduan gaya, daftar tugas, prompt Blender
public/         warehouse.glb, decoder Draco, favicon
scripts/        pemeriksa tour.json dan GLB
src/
  components/   panel, metrik, hero, rail, CTA, fallback 2D
  data/         tour.json, tipe, format angka
  hooks/        scroll, stasiun aktif, media query
  sim/          simulator data di balik interface DataSource
  styles/       token warna dan tipografi
  three/        scene, kamera, instancing, culling, objek bergerak
tests/          unit test
```

## Mengganti konten

Hampir semua isi ada di [`src/data/tour.json`](src/data/tour.json):

| Bagian | Isi |
|---|---|
| `site` | Brand, tagline, nomor WhatsApp (format `62...`), pesan otomatis |
| `ui` | Teks tombol dan label |
| `stations` | Judul, deskripsi, rincian, metrik, kutipan jeda, rentang scroll (`range`) |
| `packages` | Nama, harga, dan isi paket |
| `tracking` | Format resi dan daftar status |
| `simulation` | Seed dan teks aktivitas |

Aturan yang diperiksa `npm test`: 9-10 stasiun, judul maksimal 4 kata, 2-3 metrik per stasiun (kecuali hero), dan `range` berurutan tanpa tumpang tindih.

Setiap metrik punya aturan simulasi:

```json
{ "type": "counter", "perHour": 420 }
{ "type": "gauge", "min": 97.6, "max": 99.2, "step": 0.2 }
```

Judul dan deskripsi halaman ada di `index.html`. Warna ada di `src/styles/tokens.css`; warna model 3D ada di `blender/lib.py`.

Mengganti `id` stasiun juga perlu menyesuaikan `src/three/StationLight.tsx` (warna lampu) dan `src/three/Props.tsx` (gerak truk memakai `dock` dan `loading`).

## Mengganti model 3D

Sumber model adalah skrip di `blender/` (diuji pada Blender 5.3). Jalankan di konsol Python Blender atau lewat Blender MCP:

```python
root = r"D:\path\ke\gudangin"
exec(open(root + r"\blender\build_warehouse.py", encoding="utf-8").read(), {"ROOT": root})
```

Skrip membuat ulang scene `gudang` dan mengekspor `public/models/warehouse.glb`. Setelah itu jalankan `npm test`.

- Posisi kamera per stasiun diatur di `CAMERA_POINTS` pada `blender/build_warehouse.py`. Namanya harus sama dengan `camera` di `tour.json`.
- Objek bergerak harus diberi nama berawalan `moving_`, `forklift_`, atau `truck_`.
- Bila conveyor dipindah, sesuaikan `BELTS` di `src/three/Props.tsx`. Bila dinding dipindah, sesuaikan daftar pintu di `tests/cameraMath.test.ts`.
- Batas: di bawah 80.000 segitiga dan GLB di bawah 4 MB.

Catatan lebih lanjut ada di [`docs/BLENDER_PROMPTS.md`](docs/BLENDER_PROMPTS.md).

## Mengganti sumber data

UI hanya mengenal interface [`DataSource`](src/sim/DataSource.ts): `subscribe`, `getSnapshot`, `track`, dan `isSimulated`. Untuk memakai Google Sheets, API, atau WebSocket:

1. Buat implementasi baru dari `DataSource`.
2. Pasang di [`src/sim/index.ts`](src/sim/index.ts).
3. `getSnapshot` harus mengembalikan objek yang sama selama data belum berubah.
4. Set `isSimulated: false` agar label "Data simulasi" hilang. Lakukan hanya bila datanya memang asli.

## Deploy

### GitHub Pages

Otomatis. Setiap push ke `main` menjalankan [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): lint, test, build, lalu publish. Bisa juga dijalankan manual dari tab Actions.

Untuk repo baru, set **Settings > Pages > Source** ke **GitHub Actions**.

### Shared hosting

```bash
npm run build
```

Upload isi `dist/` ke `public_html/`. Path aset bersifat relatif, jadi subfolder juga bisa. File `.htaccess` (kompresi, cache, MIME `model/gltf-binary`) belum disediakan.

## Status

Rincian ada di [`docs/TASKS.md`](docs/TASKS.md). Yang belum selesai:

- Uji di perangkat Android dan iOS Safari asli, termasuk target minimal 30 fps.
- Konten asli: teks, angka, paket, nomor WhatsApp.
- Meta Open Graph untuk pratinjau tautan.
- `.htaccess` untuk shared hosting.

Pengukuran Lighthouse mobile pada build lokal (PC dengan GPU desktop): Performance 71, Accessibility 100. Angka di HP asli bisa berbeda.
