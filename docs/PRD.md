# PRD — Gudang 3D Tour

**Versi:** 0.1 (draft) | **Status:** siap dikerjakan dengan Claude Code

## 1. Ringkasan
Landing page satu halaman untuk jasa gudang dan fulfillment. Pengunjung scroll panjang sambil "berjalan" di dalam gudang 3D: dari dock bongkar muat, scan barang, rak penyimpanan, packing, conveyor, sampai loading ke truk. Di tiap stasiun ada penjelasan layanan dan panel metrik bernuansa realtime (barang masuk, order diproses, akurasi). Ditutup dengan CTA konsultasi/penawaran via WhatsApp.

## 2. Latar belakang dan masalah
- Situs jasa gudang dan logistik umumnya berisi teks dan foto stok yang generik.
- Calon klien (toko online, UMKM, distributor) sulit membayangkan proses yang akan mereka dapat.
- Pemilik jasa butuh halaman yang meyakinkan dan menghasilkan permintaan penawaran.

## 3. Tujuan
1. Menjelaskan alur layanan gudang secara visual dalam satu perjalanan scroll 12-16 layar.
2. Menumbuhkan kepercayaan lewat kesan sistem yang hidup (metrik berjalan, status berganti).
3. Mengarahkan pengunjung ke CTA (WhatsApp atau formulir singkat).
4. Dibuat sebagai template: ganti `tour.json`, GLB, dan warna untuk klien lain.

## 4. Non-tujuan (v1)
- Tidak ada integrasi WMS/ERP sungguhan, login, atau dashboard klien.
- Tidak ada pelacakan resi nyata (hanya simulasi).
- Tidak ada multi-bahasa dan tidak ada CMS.

## 5. Pengguna
| Pengguna | Kebutuhan |
|---|---|
| **Pemilik toko online / UMKM** (utama) | Paham alur gudang dan harga, mudah menghubungi |
| **Distributor / procurement** | Kesan profesional, angka kapasitas dan akurasi |
| **Pemilik jasa gudang** (klien) | Halaman yang memikat dan mudah diperbarui |
| **Pembuat situs** (Bayu) | Template yang bisa dijual ulang |

## 6. Storyboard tur (target 14 layar scroll)
| No | Stasiun | Kamera | Konten |
|---|---|---|---|
| 0 | **Hero** | Gudang dari luar, truk datang | Judul, tagline, tombol "Mulai Tur", input resi (simulasi) |
| 1 | **Dock bongkar muat** | Mendekat ke pintu dock | Barang masuk, metrik: truk hari ini, pallet diterima |
| 2 | **Inspeksi dan scan** | Mengikuti paket ke scanner | Scan barcode, metrik: akurasi scan, waktu proses |
| 3 | **Penyimpanan rak** | Naik melewati lorong rak tinggi | Sistem lokasi rak, metrik: okupansi gudang (%), SKU aktif |
| 4 | **Cold / area khusus (opsional)** | Masuk ruang pendingin kecil | Suhu realtime simulasi, cocok untuk makanan |
| 5 | **Picking** | Mengikuti forklift/picker | Daftar order bergulir, metrik: order dipilih per jam |
| 6 | **Packing** | Meja packing, kardus ditutup | Standar packing, metrik: paket per jam |
| 7 | **Conveyor dan sortir** | Menyusuri conveyor | Pemilahan per kurir/tujuan, metrik: paket tersortir |
| 8 | **Loading dan keberangkatan** | Truk dimuat lalu berangkat | Status "dikirim", metrik: on-time rate |
| 9 | **Ringkasan dan CTA** | Kamera terbang naik, gudang terlihat utuh | Angka rangkuman, paket harga, tombol WhatsApp |

Antar stasiun disisipkan jeda ringan (angka naik, kutipan, foto) agar ritme tidak monoton.

## 7. Fitur v1
### Must have
- **F1 Scroll tur panjang** dengan satu master timeline dan satu pin utama.
- **F2 Kamera berjalan** sepanjang jalur kurva, titik berhenti per stasiun.
- **F3 Panel stasiun** (judul, deskripsi singkat, 2-3 metrik) yang muncul bertahap.
- **F4 Simulator realtime** (counter, status, event ringan) dengan label "Data simulasi".
- **F5 Minimap/progress rail** dan lompat ke stasiun.
- **F6 CTA WhatsApp** dengan pesan otomatis, di hero dan di akhir tur.
- **F7 Loading screen**, fallback mobile, fallback tanpa WebGL (versi 2D bergulir).

### Should have
- Input resi simulasi di hero yang menampilkan status contoh.
- Bagian paket layanan dan harga (kartu).
- Meta SEO, Open Graph, favicon.

### Could have
- Mode siang/malam gudang.
- Suara ambient opsional (default mati).
- Sambungan Google Sheets untuk metrik sungguhan.

## 8. Struktur data (`tour.json`)
```json
{
  "site": { "brand": "...", "tagline": "...", "whatsapp": "62812xxxxxxx" },
  "stations": [
    {
      "id": "scan",
      "title": "Scan dan Inspeksi",
      "range": [0.18, 0.30],
      "camera": { "target": "station_02_scan" },
      "text": "Setiap barang dipindai dan dicocokkan dengan pesanan.",
      "metrics": [
        { "key": "scanAccuracy", "label": "Akurasi scan", "unit": "%", "base": 99.6 },
        { "key": "itemsPerHour", "label": "Barang / jam", "base": 1200 }
      ]
    }
  ],
  "packages": [
    { "id": "starter", "name": "Starter", "price": "mulai Rp ...", "includes": ["..."] }
  ]
}
```

## 9. Persyaratan non-fungsional
- **Performa:** 60 fps di laptop biasa, minimal 30 fps di HP menengah; scroll tetap halus.
- **Ukuran aset:** GLB total di bawah 4 MB, JS bundle (gzip) di bawah 500 KB di luar three.
- **Kompatibilitas:** Chrome, Safari iOS 15+, Firefox, Edge terbaru; butuh WebGL2, dengan fallback 2D.
- **Aksesibilitas:** kontras AA, `prefers-reduced-motion` dihormati, navigasi keyboard ke CTA dan lompat stasiun.
- **Deployment:** build statis, jalan di shared hosting.
- **Kejujuran data:** selama data simulasi, ada label jelas; jangan menampilkan angka palsu sebagai fakta klien.

## 10. Kriteria penerimaan
- [ ] Scroll dari awal sampai akhir menjalankan 9 stasiun tanpa lompatan kamera yang kasar.
- [ ] Panjang halaman 12-16 layar tinggi dan tiap stasiun terasa punya beberapa momen.
- [ ] Mengganti `tour.json` mengubah teks dan metrik tanpa edit kode.
- [ ] Metrik berubah tiap detik tanpa membuat scroll patah.
- [ ] Tombol WhatsApp membuka chat dengan pesan terisi.
- [ ] Lolos uji di Android menengah dan iPhone.
- [ ] Lighthouse mobile: Performance minimal 70, Accessibility minimal 90.
- [ ] Build berhasil dan jalan setelah di-upload ke shared hosting.

## 11. Risiko dan mitigasi
| Risiko | Mitigasi |
|---|---|
| Scene gudang terlalu berat | Modular + instancing, batas 80k segitiga, culling per stasiun |
| Scroll panjang terasa membosankan | Beberapa momen per stasiun, metrik bergerak, jeda ringan, minimap |
| Bug pin di iOS Safari | Satu pin utama saja, uji perangkat nyata sejak awal |
| Hasil Blender kotak-kotak | Aturan smooth + bevel di `CLAUDE.md`, cek di fase prototype |
| Angka simulasi dianggap menyesatkan | Label "Data simulasi", ganti dengan data asli saat tersedia |

## 12. Milestone
1. **M1 Prototype:** lorong gudang sederhana + kamera berjalan + 2 stasiun.
2. **M2 Alpha:** 9 stasiun tersambung, simulator, konten placeholder.
3. **M3 Beta:** polish model, optimasi mobile, uji perangkat, konten asli.
4. **M4 Rilis:** deploy dan dokumentasi template.
