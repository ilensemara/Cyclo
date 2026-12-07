# Cyclo

Aplikasi penjemputan rongsok dan sampah terpilah berbasis antrean pintar (*Smart Queue*) dari titik terjauh ke terdekat dengan patokan lokasi teks tanpa GPS *live* yang boros baterai.

Repositori ini berisi MVP Pertemuan 12 mata kuliah Technopreneurship (UNIMMA).

- **Repositori GitHub:** https://github.com/ilensemara/Cyclo
- **Desain Figma:** https://www.figma.com/design/vTqPfr2bz0cwlD1Huw4eXb/Cyclo?node-id=0-1&t=BkQjfok4OpBIx2H5-1
- **Papan Kerja (GitHub Projects):** https://github.com/users/ilensemara/projects/1
- **MVP Terbit:** Belum diterbitkan ke hosting; sementara dijalankan lokal (lihat bagian **Cara Menjalankan**)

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
| Flow 1 — Warga: Foto Sampah, Pilih Material & Estimasi (Layar 1–4) | [#2](https://github.com/ilensemara/Cyclo/issues/2) | Nanda Sabrina Anggie | In Progress |
| Flow 1 — Warga: Pantau Status & Nomor Antrean (Layar 5) | [#3](https://github.com/ilensemara/Cyclo/issues/3) | Nanda Sabrina Anggie | In Progress |
| Flow 2 — Pemilik Toko/Admin: Validasi Permintaan & Tugaskan Kurir (Layar 6–7) | [#4](https://github.com/ilensemara/Cyclo/issues/4) | Annisa Liandhini | In Progress |
| Flow 2 — Pekerja/Kurir: Daftar Jemputan & Urutan Rute Antrean (Layar 8) | [#5](https://github.com/ilensemara/Cyclo/issues/5) | Shela Ilen | In Progress |
| Flow 2 — Pekerja/Kurir: Timbang Di Tempat, Bayar Tunai & Lanjut Tugas (Layar 9–10) | [#6](https://github.com/ilensemara/Cyclo/issues/6) | Shela Ilen | In Progress |
| Saldo Poin, Riwayat & Voucher QR (Fase 2) | — | Hilmy Abdurrahman | Todo |

Setiap anggota mengerjakan kartunya pada cabang (*branch*) tersendiri lalu membuka Pull Request ke `main`.

---

## Bentuk MVP dan Alasannya

- **Asumsi paling berisiko:** Penjual rongsok/warga bersedia mengajukan penjemputan dengan foto, patokan lokasi teks, dan nomor antrean rute tanpa peta GPS *live*.
- **Bentuk MVP yang dipilih:** **MVP Fungsional Satu Alur Utama (*End-to-End* Satu Hub)** yang menghubungkan tiga peran (Warga, Pemilik Toko/Admin, dan Pekerja/Kurir) menggunakan data contoh di sisi klien.
- **Alasan:** Prototipe klik biasa belum menguji apakah warga mau mengisi alamat/patokan, memilih material, dan apakah alur penugasan hingga hitung timbangan riil kurir berjalan konsisten. Dengan aplikasi web satu hub tanpa backend/peta berbayar ini, alur inti dapat langsung dicoba dari awal sampai pembayaran tunai.

---

## Cara Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Tampilan dirancang *mobile-first* untuk layar ponsel (lebar maksimal `max-w-md`), jadi nyaman dicoba langsung di browser maupun mode perangkat ponsel.

Perintah pemeriksaan lainnya:

```bash
npm test        # uji logika estimasi, timbangan, smart queue, dan validasi
npm run lint    # ESLint
npm run build   # build produksi Next.js
```

---

## Alur Utama (Sesuai Desain Figma)

1. **Warga (Flow 1, Layar 1–5):**
   - Unggah foto sampah (atau coba cepat dengan foto contoh) sambil melihat panduan foto benar vs bukan.
   - Pilih material yang ada di foto (Kardus, Kertas & Koran, Botol Plastik, Besi, Kaleng & Aluminium, Minyak Jelantah).
   - Lihat perkiraan pendapatan dan isi alamat + patokan lokasi, lalu kirim permintaan jemput.
   - Pantau status penjemputan dan nomor antrean (`1. Diajukan → 2. Dijemput → 3. Selesai`).
2. **Pemilik Toko / Admin (Flow 2, Layar 6–7):**
   - Tinjau permintaan baru beserta estimasi pendapatan, lalu pilih **Tolak** atau **Terima Permintaan**.
   - Pilih pekerja penjemput (**Mas Asep** atau **Mas Boni**) dan kirim tugas ke kurir.
3. **Pekerja / Kurir (Flow 2, Layar 8–10):**
   - Lihat **Daftar Jemputan** yang otomatis diurutkan dari titik terjauh ke terdekat (*Smart Queue*).
   - Buka **Timbang Di Tempat**, masukkan berat riil per material (`-` / `+`) untuk menghitung total bayar tunai otomatis, lalu konfirmasi **Sudah Dibayar Tunai** dan lanjut ke rumah berikutnya.

---

## Definition of Done

Sebuah kartu boleh dipindahkan ke **Done** apabila:

1. Kode sudah digabung ke `main` melalui *Pull Request*.
2. `npm test`, `npm run lint`, dan `npm run build` lulus tanpa error.
3. Alur kartu sudah dicoba di browser desktop maupun lebar layar ponsel, termasuk validasi input kosong/tidak valid.
4. Tidak ada kunci API, kata sandi, atau data pribadi asli di dalam kode maupun riwayat *commit*.
5. Sudah dibaca dan diberi komentar *review* oleh minimal satu anggota tim lain di Pull Request.

---

## Catatan Uji

### Pemeriksaan mandiri

| Pemeriksaan | Cara | Hasil |
| --- | --- | --- |
| Logika inti & validasi | `npm test` (`lib/cyclo.test.mts`) | Lulus 8 dari 8 uji (estimasi, timbangan, rute Smart Queue, validasi foto & form) |
| Kualitas kode & build | `npm run lint` dan `npm run build` | Lulus tanpa error maupun peringatan |
| Alur UI & perangkat lain | Uji manual di browser (`npm run dev`) | *(Jalankan `npm run dev` dan catat hasil uji di sini)* |

### Uji dengan pengguna (minimal 3 pengguna di luar tim)

| Pengguna | Tugas | Berhasil? | Hambatan yang terlihat | Perbaikan yang direncanakan |
| --- | --- | --- | --- | --- |
| P1 | Ajukan foto sampah, pilih material, dan kirim jemputan sebagai Warga | *(Belum diisi)* | *(Isi hasil pengamatan P1)* | *(Isi rencana perbaikan)* |
| P2 | Terima permintaan & tugaskan kurir (Admin), lalu timbang di tempat (Kurir) | *(Belum diisi)* | *(Isi hasil pengamatan P2)* | *(Isi rencana perbaikan)* |
| P3 | Uji alur lengkap melalui ponsel/peramban lain tanpa bantuan | *(Belum diisi)* | *(Isi hasil pengamatan P3)* | *(Isi rencana perbaikan)* |

---

## Hal yang Sengaja Belum Dibuat (Fase 2)

- **Saldo Poin, Riwayat & Voucher QR:** Pada MVP Fase 1 pembayaran langsung disimulasikan tunai di tempat agar alur dasar setor–timbang teruji lebih dulu.
- **Notifikasi WhatsApp Otomatis saat Kurir Mendekat:** Membutuhkan API gateway berbayar; status dipantau langsung dari halaman aplikasi.
- **Validasi Foto AI & Timbangan Bluetooth Fisik:** Masih disimulasikan lewat pilihan manual warga, verifikasi admin, dan input berat manual kurir.
- **GPS Live & Peta Berbayar:** Memakai patokan lokasi teks dan jarak contoh di `lib/cyclo.ts` tanpa layanan peta eksternal.
- **Backend & Basis Data:** Memakai state klien untuk kemudahan uji coba langsung tanpa login.
- **Rekaman Layar & Tangkapan Layar:** Belum ditambahkan ke repositori (lengkapi sebelum pengumpulan akhir).

---

## Struktur Proyek

```text
app/page.tsx                        pengelola state terpadu & pengalih peran (Warga, Toko, Kurir)
app/layout.tsx                      metadata dan tata letak dasar
app/globals.css                     tema warna dan gaya Tailwind CSS
app/_components/WargaFlow.tsx       Flow 1: beranda, foto, pilih material, estimasi, antrean (Layar 1-5)
app/_components/PemilikFlow.tsx     Flow 2: permintaan baru & penugasan pekerja (Layar 6-7)
app/_components/PekerjaFlow.tsx     Flow 2: daftar jemputan, timbang di tempat, selesai (Layar 8-10)
lib/cyclo.ts                        data contoh, kalkulasi estimasi/timbang, Smart Queue, validasi
lib/cyclo.test.mts                  uji unit Node.js untuk logika Cyclo
```

---

## Pemeriksaan yang Sudah Dijalankan

- `npm test`: 8 uji lulus.
- `npm run lint`: lulus tanpa peringatan.
- `npm run build`: berhasil, halaman `/` dirender statis.
