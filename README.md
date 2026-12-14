# Cyclo

Aplikasi penjemputan rongsok dan sampah terpilah berbasis antrean pintar (*Smart Queue*) dari titik terjauh ke terdekat dengan referensi **Zona & Patokan Lokasi Teks** tanpa GPS *live* yang boros baterai.

Repositori ini berisi MVP mata kuliah Technopreneurship (UNIMMA) dengan **3 Portal Sudut Pandang (POV) Mandiri** yang saling tersinkronisasi lintas-tab secara *real-time*.

- **Repositori GitHub:** https://github.com/ilensemara/Cyclo
- **Desain Figma:** https://www.figma.com/design/vTqPfr2bz0cwlD1Huw4eXb/Cyclo?node-id=0-1&t=BkQjfok4OpBIx2H5-1
- **Papan Kerja (GitHub Projects):** https://github.com/users/ilensemara/projects/1

---

## Tim

| Nama | NPM |
| --- | --- |
| Shela Ilen | 24.0504.0001 |
| Nanda Sabrina Anggie | 24.0504.0012 |
| Annisa Liandhini | 24.0504.0021 |
| Hilmy Abdurrahman | 24.0504.0026 |

## Kartu Sprint

| Kartu Sprint | Issue | Pemilik | Status |
| --- | --- | --- | --- |
| POV 1 — Warga (`/warga`): Foto Sampah, Skala Volume, Zona & Patokan Teks | [#2](https://github.com/ilensemara/Cyclo/issues/2) | Nanda Sabrina Anggie | Done |
| POV 1 — Warga (`/warga`): Pantau Urutan Smart Queue & Struk Digital | [#3](https://github.com/ilensemara/Cyclo/issues/3) | Nanda Sabrina Anggie | Done |
| POV 2 — Admin Rongsokan (`/admin`): Validasi Foto, Verifikasi Jarak & Tugaskan Armada | [#4](https://github.com/ilensemara/Cyclo/issues/4) | Annisa Liandhini | Done |
| POV 3 — Pengambil Rongsok (`/kurir`): Rute Smart Queue Terjauh → Terdekat & Kloter | [#5](https://github.com/ilensemara/Cyclo/issues/5) | Shela Ilen | Done |
| POV 3 — Pengambil Rongsok (`/kurir`): Panduan Patokan, Timbang Desimal & Bayar Tunai | [#6](https://github.com/ilensemara/Cyclo/issues/6) | Shela Ilen | Done |
| Saldo Poin, Riwayat Lintas Kota & Voucher QR (Fase 2) | — | Hilmy Abdurrahman | Planned (Fase 2) |

---

## Bentuk MVP dan Alasannya

- **Asumsi paling berisiko:** Warga penjual rongsok, admin lapak, dan kurir lapangan dapat menjalankan penjemputan secara rapi hanya berbekal foto sampah terpilah, zona & patokan lokasi teks, serta urutan *Smart Queue* tanpa peta GPS *live*.
- **Bentuk MVP yang dipilih:** **Aplikasi Web Fungsional 3 Portal POV Terpisah (`/warga`, `/admin`, `/kurir`)** yang terhubung secara *real-time* di sisi klien (`localStorage` + `BroadcastChannel`).
- **Alasan:** Memisahkan ketiga peran ke halaman masing-masing mencegah kebocoran informasi antar-peran dan memungkinkan simulasi realistis di 3 tab/layar berbeda dari awal pengajuan foto sampai pembayaran tunai dan rekap gudang tanpa biaya server maupun API peta berbayar.

---

## Pemisahan 3 Portal POV

1. **Beranda Pemilih Portal (`/`)** — Penjelasan singkat konsep *Smart Queue* tanpa GPS, ringkasan status sistem, dan tombol reset data simulasi.
2. **POV 1 · Portal Warga (`/warga`)**
   - Unggah foto sampah terpilah (dikompres otomatis) atau coba cepat dengan ilustrasi contoh, disertai daftar harga beli lapak terbaru.
   - Pilih jenis material & perkiraan skala volume (*Sedikit ±1–3 kg*, *Sedang ±4–8 kg*, *Banyak ±10–20 kg*).
   - Isi identitas, nomor HP/WA aktif, zona wilayah (penentu jarak referensi tanpa GPS), alamat, patokan fisik rumah, dan jam ketersediaan di rumah.
   - Pantau posisi urutan jemput nyata di rute kurir, alasan penolakan/kendala (lengkap dengan fitur *Perbaiki & Ajukan Ulang*), opsi *Batalkan Pengajuan*, serta *Struk Digital* rincian timbangan (`kg` dan `liter` terpisah).
3. **POV 2 · Portal Admin Rongsokan (`/admin`)**
   - Periksa foto bukti sampah warga, skala volume, kontak WA/HP, dan patokan lokasi.
   - Verifikasi zona & sesuaikan jarak referensi (`km` dari lapak) atau tolak pengajuan disertai alasan jelas.
   - Tugaskan kurir (*Motor Bak* vs *Pick Up*) dengan memantau beban antrean aktif, kapasitas muatan (`kg`), sisa modal tunai, dan penguncian kloter otomatis.
   - Pantau rekap pembukuan stok masuk gudang harian serta ubah **Harga Beli Harian** per material.
4. **POV 3 · Portal Pengambil Rongsokan (`/kurir`)**
   - Pantau sisa modal tunai pegangan, persentase kapasitas muatan bak armada, dan alur sapuan rute teks (`Lapak → Titik Terjauh → ... → Kembali ke Lapak`).
   - Eksekusi terkunci pada Prioritas 1 (titik terjauh kloter aktif) dalam 2 tahap: **Panduan Patokan Lokasi** (foto rongsok, kontak telepon warga, opsi lapor kendala jika rumah kosong) lalu **Kalkulator Timbang Riil**.
   - Input berat desimal (`±0.5`, `±1`, atau ketik `0.1`) mulai dari `0`, fitur **`+ Tambah Material`** susulan di tempat, dan konfirmasi pembayaran tunai.

---

## Cara Menjalankan

```bash
npm install
npm run dev
```

Buka di browser:
- `http://localhost:3000` — Beranda pemilihan 3 portal POV
- `http://localhost:3000/warga` — Portal Warga
- `http://localhost:3000/admin` — Portal Admin Rongsokan
- `http://localhost:3000/kurir` — Portal Pengambil Rongsokan

Pemeriksaan kualitas kode:

```bash
npm test        # 12 uji unit (estimasi volume, timbang desimal kg/liter, zona, kloter Smart Queue, validasi)
npm run lint    # pemeriksaan ESLint
npm run build   # build produksi Next.js
```

---

## Definition of Done

1. Kode tergabung ke `main` dan ketiga portal (`/warga`, `/admin`, `/kurir`) berjalan mandiri tanpa kebocoran antarmuka antar-peran.
2. `npm test` (12/12 lulus), `npm run lint`, dan `npm run build` lulus tanpa error maupun peringatan.
3. Validasi input kosong/tidak valid, alur penolakan dengan alasan, pelaporan kendala lokasi, dan sinkronisasi lintas-tab berfungsi penuh.
4. Tidak ada kunci API, kata sandi, atau data pribadi asli di dalam repositori.

---

## Hal yang Sengaja Belum Dibuat (Fase 2)

- **Saldo Poin & Voucher QR:** Fase 1 berfokus memvalidasi transaksi bayar tunai langsung di depan rumah dan pembukuan kas/stok lapak.
- **Notifikasi WhatsApp Otomatis:** Membutuhkan gateway API berbayar; saat ini status dipantau langsung dari Portal Warga dan kontak kurir/warga tersedia via tautan panggilan langsung.
- **Deteksi Material AI & Timbangan Bluetooth:** Masih menggunakan verifikasi visual foto oleh Admin dan kalkulator timbang riil desimal oleh Kurir.
- **Pelacakan Peta GPS Live:** Sengaja dihindari demi menghemat baterai ponsel pekerja lapangan dan biaya peta berbayar, digantikan oleh referensi Zona Wilayah + Patokan Fisik Teks.

---

## Struktur Proyek

```text
app/page.tsx                        beranda pemilih 3 portal POV & reset simulasi
app/warga/page.tsx                  rute mandiri POV 1: Portal Warga
app/admin/page.tsx                  rute mandiri POV 2: Portal Admin Rongsokan
app/kurir/page.tsx                  rute mandiri POV 3: Portal Pengambil Rongsokan
app/_components/PortalHeader.tsx    header identitas khusus tiap portal
app/_components/WargaFlow.tsx       alur warga: foto, volume, zona/patokan, antrean, struk
app/_components/PemilikFlow.tsx     alur admin: validasi foto, jarak, armada, rekap gudang & harga
app/_components/PekerjaFlow.tsx     alur kurir: rute teks, modal/muatan, patokan, timbang desimal
lib/cyclo.ts                        model domain, zona tanpa GPS, kloter Smart Queue, kalkulasi & validasi
lib/useCycloStore.ts                penyimpanan lokal & sinkronisasi real-time lintas-tab
lib/cyclo.test.mts                  uji unit Node.js untuk seluruh fungsi logika Cyclo
```
