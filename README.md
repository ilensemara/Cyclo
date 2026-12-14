# Cyclo

Aplikasi penjemputan rongsok dan sampah terpilah berbasis antrean pintar (*Smart Queue*) dari titik terjauh ke terdekat dengan referensi **Zona & Patokan Lokasi Teks** tanpa GPS *live* yang boros baterai.

Repositori ini berisi MVP mata kuliah Technopreneurship (UNIMMA) dengan **3 Portal Sudut Pandang (POV) Terpisah** yang saling tersinkronisasi lintas-tab secara *real-time*.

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

---

## Pemisahan 3 Portal POV Mandiri

Ketiga peran pengguna kini dipisahkan ke rute masing-masing (tidak lagi tercampur dalam satu *tab bar* layar) dan terhubung otomatis melalui `localStorage` + `BroadcastChannel` sehingga dapat diuji layaknya 3 perangkat berbeda di 3 tab browser:

1. **Halaman Utama Pemilih Portal (`/`)** — Ringkasan sistem & tombol reset data simulasi.
2. **POV 1 · Portal Warga (`/warga`)** — Khusus warga penjual rongsok & sampah terpilah.
3. **POV 2 · Portal Admin Rongsokan (`/admin`)** — Khusus pemilik toko / koordinator lapak *Rongsok Berkah Jaya*.
4. **POV 3 · Portal Pengambil Rongsokan (`/kurir`)** — Khusus pekerja lapangan / kurir penjemput rongsok.

---

## Catatan Pembaruan & Perbaikan (Changelog Koreksi MVP)

### 1. Arsitektur & Logika Inti *Smart Queue* Tanpa GPS
- **Pemisahan 3 Rute POV (`/warga`, `/admin`, `/kurir`):** Menghapus *tab bar* gabungan agar warga tidak melihat antrean internal toko/kurir dan menghapus teks panduan yang bocor antar-peran.
- **Sinkronisasi Lintas-Tab (`lib/useCycloStore.ts`):** Data pengajuan, foto, perubahan harga material, penugasan rute, hingga struk pembayaran langsung tersinkronisasi *real-time* antar-tab dan tidak hilang saat halaman di-*refresh*.
- **Sistem Zona Patokan Tanpa GPS (`ZONA_PATOKAN`):** Mengganti jarak statis *hardcoded* `2.5 km` dengan referensi zona wilayah/koridor jalan (0.9 km – 3.4 km dari lapak) yang dipilih warga dan dapat diverifikasi Admin.
- **Penguncian Kloter Keberangkatan (*Batch Locking*):** Jika kurir sedang di tengah perjalanan menyapu rute aktif, tugas baru yang ditugaskan Admin otomatis masuk ke **Kloter Berikutnya** agar kurir tidak dipaksa putar balik menjauh sebelum rute aktif selesai.

### 2. Perbaikan POV 1 — Warga (`/warga`)
- **Penyimpanan & Kompresi Foto Sampah:** Foto unggahan warga (maupun ilustrasi foto contoh) dikompres dan disimpan ke data pesanan sehingga tampil nyata di layar Admin & Kurir.
- **Taksiran Skala Volume (`SKALA_VOLUME`):** Warga memilih perkiraan jumlah rongsok (*Sedikit ±1–3 kg*, *Sedang ±4–8 kg*, *Banyak ±10–20 kg*) agar estimasi pendapatan proporsional.
- **Identitas, Kontak WA/HP, Zona & Jadwal Ketersediaan:** Warga dapat mengisi nama, nomor HP aktif (tervalidasi), zona wilayah, alamat, patokan fisik rumah, serta jam ketersediaan di rumah.
- **Transparansi Posisi Antrean & Struk Digital:** Menampilkan posisi urutan jemput nyata di rute kurir (beserta nama kurir & jenis armada), alasan penolakan/kendala yang jelas dengan fitur **Perbaiki & Ajukan Ulang**, tombol **Batalkan Pengajuan**, serta **Struk Digital Rincian Timbangan** per material (`kg` dan `liter` terpisah akurat).

### 3. Perbaikan POV 2 — Admin Rongsokan (`/admin`)
- **Pratinjau Foto Bukti Sampah Warga:** Admin kini melihat foto sampah warga secara langsung sebelum memutuskan menerima atau menolak.
- **Penolakan dengan Alasan Jelas:** Menolak pengajuan wajib disertai alasan standar atau alasan khusus yang otomatis diteruskan ke warga.
- **Verifikasi Zona & Koreksi Jarak Patokan (`km`):** Admin dapat memverifikasi zona dan menyesuaikan estimasi jarak dari lapak sebelum mengirim tugas ke kurir.
- **Informasi Beban & Kapasitas Armada Kurir:** Menampilkan jumlah antrean aktif, sisa modal tunai, kapasitas muatan terpakai (`kg`), dan status perjalanan masing-masing kurir (*Motor Bak* vs *Pick Up*).
- **Rekap Pembukuan Gudang & Pengaturan Harga Harian:** Tab khusus untuk memantau transaksi selesai, total kas keluar, rincian stok masuk per jenis material (`kg` & `liter`), log kendala, serta tombol pengubah **Harga Beli Harian** yang langsung berlaku di seluruh portal.

### 4. Perbaikan POV 3 — Pengambil Rongsokan / Kurir (`/kurir`)
- **Indikator Sisa Modal Tunai & Kapasitas Muatan Armada:** Kurir dapat memantau sisa uang tunai pegangan dan persentase beban muatan bak terhadap batas kapasitas kendaraan.
- **Alur Sapuan Rute Teks & Disiplin Prioritas *Smart Queue*:** Menampilkan urutan perjalanan teks (`Lapak → Titik Terjauh → ... → Kembali ke Lapak`) dan mengunci eksekusi pada Prioritas 1 agar urutan rute terjaga.
- **2 Tahap Kunjungan Lapangan:** Memisahkan tahap **1. Panduan Patokan Menuju Lokasi** (melihat patokan fisik besar, foto sampah warga, jadwal di rumah, & tombol panggil nomor HP warga) dan tahap **2. Kalkulator Timbang Riil** setelah tiba di lokasi.
- **Timbangan Desimal & Tambah Material Susulan di Lokasi:** Berat awal dimulai dari `0` (bukan angka asumsi), mendukung kelipatan desimal (`±0.5`, `±1`, atau ketik `0.1`), dapat **menambahkan jenis material baru di lokasi** jika warga menitip barang tambahan, serta memisahkan satuan `kg` dan `liter`.
- **Pelaporan Kendala Kunjungan:** Tersedia opsi pelaporan jika warga tidak berada di rumah atau alamat/patokan tidak ditemukan agar kurir dapat lanjut ke antrean berikutnya.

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

Perintah pemeriksaan kualitas kode:

```bash
npm test        # uji unit logika estimasi, timbangan desimal, zona, kloter Smart Queue & validasi
npm run lint    # pemeriksaan ESLint
npm run build   # build produksi Next.js
```

---

## Struktur Proyek

```text
app/page.tsx                        beranda pemilih 3 portal POV & reset simulasi
app/warga/page.tsx                  rute mandiri POV 1: Portal Warga
app/admin/page.tsx                  rute mandiri POV 2: Portal Admin Rongsokan
app/kurir/page.tsx                  rute mandiri POV 3: Portal Pengambil Rongsokan
app/_components/PortalHeader.tsx    header identitas khusus tiap portal
app/_components/WargaFlow.tsx       alur lengkap warga: foto, volume, zona/patokan, antrean, struk
app/_components/PemilikFlow.tsx     alur lengkap admin: validasi foto, jarak, armada, rekap gudang & harga
app/_components/PekerjaFlow.tsx     alur lengkap kurir: rute teks, modal/muatan, patokan, timbang desimal
lib/cyclo.ts                        model domain, zona tanpa GPS, kloter Smart Queue, kalkulasi & validasi
lib/useCycloStore.ts                penyimpanan lokal & sinkronisasi real-time lintas-tab
lib/cyclo.test.mts                  uji unit Node.js untuk seluruh fungsi logika Cyclo
```
