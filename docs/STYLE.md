# STYLE — Gudang 3D Tour

## 1. Arah visual
Industrial-modern yang bersih dan "teknologis": warna netral hangat dengan aksen oranye safety, nuansa dashboard operasional. Low-poly halus (smooth shaded), cahaya studio lembut. Kesan: **rapi, andal, bergerak, terukur**.

Kata kunci: **efisien, presisi, hidup, tepercaya**.

## 2. Palet warna (`src/styles/tokens.css`)
| Token | Hex | Pemakaian |
|---|---|---|
| `--bg` | `#0F1720` | Latar gelap utama (area HUD/panel) |
| `--steel` | `#2B3947` | Permukaan panel, struktur gudang |
| `--concrete` | `#C9D1D8` | Lantai, teks sekunder |
| `--paper` | `#F4F1EA` | Kardus, kartu terang, teks di atas gelap |
| `--safety` | `#FF7A1A` | Aksen utama, CTA, highlight stasiun aktif |
| `--cyan` | `#38D0E0` | Indikator realtime, garis data, scan |
| `--ok` | `#3BC47A` | Status berhasil / on-time |
| `--warn` | `#F2C94C` | Peringatan ringan |

Aturan: satu aksen dominan per layar (`--safety`), `--cyan` hanya untuk elemen data/realtime. Kontras teks minimal 4.5:1.

## 3. Tipografi
- **Judul:** Space Grotesk, 600-700
- **Isi:** Inter, 400-500
- **Angka/metrik:** JetBrains Mono, 500 (tabular, terasa "dashboard")
- Skala (rem): 0.75 / 0.875 / 1 / 1.25 / 2 / 3.5
- Judul stasiun maksimal 4 kata, huruf kapital kecil untuk label (`STASIUN 03`). Paragraf maksimal 3 baris di mobile.
- Font dari Google Fonts, `font-display: swap`, fallback `system-ui` / `ui-monospace`.

## 4. Layout dan komponen
- Scene 3D memenuhi layar (pinned). UI melayang di atasnya.
- **Panel stasiun:** kartu semi-transparan (`--steel` 80%, blur ringan), radius 14 px, garis tipis `--cyan` 30%, diletakkan di kiri/kanan bawah agar jalur kamera tetap terlihat.
- **Kartu metrik:** angka besar monospace, label kecil `--concrete`, indikator kecil (titik berkedip `--cyan`) untuk status realtime.
- **Label "Data simulasi":** chip kecil di sudut panel, tidak mengganggu.
- **Progress rail/minimap:** garis vertikal di sisi layar dengan titik per stasiun, titik aktif `--safety`.
- **Tombol utama:** latar `--safety`, teks `--bg`, radius 12 px, tinggi minimal 48 px. **WhatsApp:** `#25D366` hanya untuk CTA pesan.
- Padding horizontal 20 px (mobile), 56 px (desktop). Target sentuh minimal 44x44 px.

## 5. Gaya 3D
- Pencahayaan: hemisphere light lembut, satu directional light netral-hangat, lampu area kecil di tiap stasiun (warna sedikit berbeda untuk identitas).
- Material: `MeshStandardMaterial`, roughness 0.6-0.9, metalness rendah; sedikit emissive untuk layar, scanner, dan lampu indikator.
- Lantai beton halus dengan garis marka kuning/putih sebagai penuntun kamera.
- Kardus dan palet berwarna `--paper`/kayu muda, rak `--steel`, aksen oranye pada pagar dan marka.
- Semua mesh smooth shaded; tepi diberi bevel kecil.
- Fog tipis dengan warna `--bg` untuk memberi kedalaman lorong.

## 6. Motion
- Easing: `power3.out` untuk masuk, `none`/linear untuk kamera yang di-scrub (diredam damping), `power2.inOut` untuk transisi UI.
- Panel masuk 0.5-0.8 s dengan stagger 0.07 s; angka metrik menghitung naik halus (tween 0.6 s).
- Gerakan ambient: forklift berjalan pelan, kardus bergerak di conveyor, lampu scanner berkedip. Maksimal 3-4 gerakan ambient aktif per stasiun.
- Parallax hero kecil (maks 20 px UI, 0.3 unit objek).
- `prefers-reduced-motion`: matikan gerakan ambient, ganti kamera berjalan dengan fade antar stasiun.

## 7. Nada tulisan (copywriting)
- Bahasa Indonesia lugas, profesional, kalimat pendek. Hindari jargon berlebihan.
- Fokus ke hasil: akurat, cepat, terlacak.
- Angka ditulis jelas dengan satuan: `1.240 paket/jam`, `99,6%`.
- Contoh judul: "Barang masuk, langsung tercatat", "Setiap rak punya alamat", "Dikemas rapi, dikirim tepat waktu".
- Pesan WhatsApp otomatis: "Halo, saya tertarik dengan layanan gudang. Bisa minta penawaran untuk [jumlah SKU/paket per bulan]?"

## 8. Gaya kode
- TypeScript strict, komponen fungsional, hooks untuk scroll dan simulasi.
- Penamaan: komponen `PascalCase`, hook `useXxx`, data `kebab-case.json`, konstanta `UPPER_SNAKE`.
- Warna hanya dari CSS variables `tokens.css`; tidak ada hex langsung di komponen.
- Komentar hanya untuk "kenapa". Prettier + ESLint sebelum commit. Commit: `feat:`, `fix:`, `chore:`.
