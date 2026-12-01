# DIBACA!
# Cyclo

Aplikasi penjemputan rongsok dan sampah terpilah berbasis antrean pintar (*Smart Queue*) dari titik terjauh ke terdekat tanpa GPS *live* yang boros baterai.

- **Repositori GitHub:** https://github.com/ilensemara/Cyclo
- **Desain Figma:** `[(https://www.figma.com/design/vTqPfr2bz0cwlD1Huw4eXb/Pilahin?node-id=0-1&t=yp80d8tQP6ZwbkRZ-1)]`
  
---

## Anggota Tim & Pembagian Kartu (Sprint Backlog)

1. `[24.0504.0001]`, **Shela Ilen** — Kartu: `[Eksekusi & Input Berat Kurir]`
2. `[24.0504.0012]`, **Nanda Sabrina Anggie** — Kartu: `[Form Setor & Pantau Antrean Warga]`
3. `[24.0504.0021]`, **Annisa Liandhini** — Kartu: `[Validasi Foto & Urutan Rute Admin]`
4. `[24.0504.0026]`, **Hilmy Abdurrahman** — Kartu: `[Saldo Poin, Riwayat & Voucher QR]`

---

## Bentuk MVP & Alasan Pemilihan

- **Asumsi Paling Berisiko:** Penjual rongsok/warga bersedia mengajukan penjemputan dengan patokan lokasi dan memantau nomor antrean rute tanpa peta GPS *live*.
- **Bentuk MVP yang Dipilih:** MVP Fungsional Satu Alur Utama (*End-to-End* Satu Hub).
- **Alasan:** Bentuk ini paling efektif untuk membuktikan bahwa alur inti Cyclo—mulai dari penjual mengajukan setor sampah dengan patokan lokasi, admin memvalidasi serta mengurutkan rute terjauh ke terdekat, hingga kurir menimbang dan menambah saldo poin otomatis—dapat berjalan terhubung antar-peran tanpa biaya integrasi peta *live* yang mahal.

---

## Definition of Done (DoD) Tim

1. Fitur pada kartu berjalan sesuai alur utama tanpa *error* atau *crash*.
2. Input kosong atau data tidak masuk akal tertangani dengan baik (aplikasi tetap aman).
3. Tidak ada kunci API, kata sandi, atau data pribadi di dalam kode maupun riwayat *commit*.
4. Sudah dikerjakan di *branch* tersendiri dengan pesan *commit* yang menyebut perubahan dan nama kartu.
5. Sudah melewati *Pull Request*, mendapat komentar *review* dari minimal 1 anggota tim, dan di-*merge* ke `main`.
6. Tampilan dapat dibuka dan berjalan normal di perangkat/browser lain.

---

## Note Alur Kerja Git Tim:
1. Saat memulai, selalu pindah ke `main` dan tarik perubahan terbaru:
   - `git switch main`
   - `git pull`
2. Buat cabang (*branch*) baru sesuai kartumu (jangan kerja langsung di `main`):
   - `git switch -c nama-cabang-kartu`
3. Setelah selesai edit, lakukan *commit* kecil-kecil dengan pesan yang jelas dan sebutkan nama kartunya:
   - `git add .`
   - `git commit -m "Tambah form setor dan patokan lokasi (kartu: Form Setor)" > Contoh catatan untuk update terbaru` 
   - `git push -u origin nama-cabang-kartu`
4. Buka **Pull Request** di GitHub dari cabangmu ke `main`, minta 1 teman untuk *review* & menulis komentar, lalu klik **Merge** setelah memenuhi *Definition of Done*.
5. Pindahkan kartu di papan kerja ke kolom **Done** dan catat perubahan di bagian **Log** di bawah.

---

## Cara Menjalankan / Membuka MVP:
`[Sesuaikan dengan teknologi yang dipakai tim — contoh di bawah untuk Flutter / Web]`

### Jika menggunakan Flutter (HP Android / Emulator):
1. Pastikan *Developer Options* dan *USB Debugging* di HP sudah aktif, lalu sambungkan kabel USB ke laptop.
2. Jalankan perintah berikut di terminal proyek:
   - `flutter pub get`
   - `flutter run`
3. Jika memakai backend lokal di port 8080, jalankan: `adb reverse tcp:8080 tcp:8080`.

### Jika menggunakan Web (HTML/JS/Laravel):
1. Clone repositori: `git clone https://github.com/ilensemara/Cyclo.git`
2. Masuk ke folder proyek dan jalankan server lokal (`php artisan serve` atau buka `index.html` melalui Live Server).

---

## Hal yang Sengaja Belum Dibuat (Fase 2) & Alasannya

1. **Notifikasi WhatsApp Otomatis saat Kurir Mendekat:** Belum diintegrasikan karena membutuhkan API gateway berbayar; pada MVP status antrean dipantau langsung dari halaman aplikasi.
2. **Validasi Foto Otomatis Berbasis AI & Timbangan Bluetooth Fisik:** Masih disimulasikan melalui verifikasi manual admin dan input berat manual kurir agar fokus menguji alur antrean utama terlebih dahulu.
3. **Cetak Surat Tugas Offline & Pencairan ke E-Wallet:** Ditunda ke Fase 2 setelah uji coba satu hub berhasil membuktikan alur penukaran poin voucher QR berjalan lancar.
4. **Multi-Hub & Multi-Armada:** MVP difokuskan untuk simulasi satu hub dan satu rute kurir terlebih dahulu agar pengujian lebih terkendali.
