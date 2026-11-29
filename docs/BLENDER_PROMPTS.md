# Prompt Blender MCP yang berhasil

Diuji pada Blender 5.3.0. Sumber kebenaran model adalah skrip di `blender/`, bukan file `.blend`.

## Menjalankan build

Prompt:

> Jalankan `blender/build_warehouse.py` di Blender dengan `ROOT` menunjuk ke folder repo, lalu laporkan jumlah segitiga, face yang masih flat, dan objek dengan scale/rotasi belum di-apply.

Kode:

```python
root = r"D:\Coding\Web\gudangin"
exec(open(root + r"\blender\build_warehouse.py", encoding="utf-8").read(), {"ROOT": root})
```

Skrip hanya membuat ulang scene `gudang`; scene lain di file tidak disentuh. Hasil ekspor: `public/models/warehouse.glb`.
Setelah itu jalankan `node scripts/check-glb.mjs`.

## Prompt modeling

> Buat modul rak, palet, tiga ukuran kardus, dan pagar dari kotak ber-bevel 1 segmen, shade smooth, dengan modifier Weighted Normal yang di-apply sekali pada modul. Letakkan sebagai linked duplicate. Palet warna dari `docs/STYLE.md`. Jalur utama memanjang di sumbu Y Blender (menjadi -Z di three.js).

> Tambahkan stasiun dock (dinding dengan tiga pintu, kusen oranye, bumper) dan stasiun scan (conveyor, gerbang scanner dengan garis cyan emissive, meja layar). Buat Empty `station_NN_nama` sebagai posisi kamera dan `look_NN_nama` sebagai arah pandang.

> Lengkapi gudang sampai 10 titik kamera: rak tinggi bertumpuk, ruang pendingin berpintu lebar, meja packing, conveyor sortir bercabang, dock keluar, truk, dan forklift. Beri nama objek bergerak `moving_*`, `forklift_*`, `truck_*`. Jaga total di bawah 80.000 segitiga.

## Pelajaran

- Anggaran segitiga paling cepat habis di rak dan palet; hapus bevel pada bidang yang tidak terlihat (papan bawah palet, alas rak).

- Bevel 1 segmen + Weighted Normal memberi tepi halus dengan segitiga jauh lebih hemat daripada bevel 3 segmen.
- Terapkan modifier ke mesh modul sebelum diduplikasi, supaya GLB tetap berbagi satu mesh.
- Ekspor dengan `use_active_scene=True`, tanpa kamera dan lampu.
- `look` dengan `shading: material` cukup untuk memeriksa bentuk tanpa menambah lampu.
