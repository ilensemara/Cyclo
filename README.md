# Cyclo

Aplikasi penjemputan rongsok dan sampah terpilah berbasis antrean pintar dengan rute searah dari titik terjauh ke terdekat dan harga transparan tanpa peta GPS live yang mahal.

---

## 1. Anggota Tim, Peran, dan Pembagian Kartu

| Nama Anggota | Peran Scrum | Kartu Sprint Backlog |
| :--- | :--- | :--- |
| Shela Ilen| Developers *(sesuaikan peran tim)* | Alur setor & kirim foto rongsok penjual |
| Annisa Liandhini Tri P | Product Owner *(sesuaikan peran tim)* | Pantau status & nomor antrean penjemputan |
| Nanda Sabrina | Scrum Master *(sesuaikan peran tim)* | Dashboard admin: validasi foto & urutan rute |
| Hilmy Abdurrahman | Developers *(sesuaikan peran tim)* | Tampilan kurir: daftar rute & tombol "Sudah Diambil" |

---

## 2. Bentuk MVP dan Alasannya

**Asumsi paling berisiko:** Warga mau memakai penjemputan rongsok berbasis nomor antrean dan patokan lokasi tanpa peta GPS live.

**Bentuk MVP yang dipilih:** Prototipe klik yang diuji. Kami memilih bentuk ini karena tim sudah memiliki desain layar di Figma yang dihubungkan menjadi alur klik interaktif, sehingga menjadi cara tercepat dan termurah untuk menguji pemahaman pengguna terhadap alur setor foto rongsok, patokan lokasi, dan pemantauan nomor antrean tanpa membangun sistem penuh atau peta GPS live yang mahal. Dengan prototipe klik ini, tim dapat langsung mengamati titik kebingungan pengguna sebelum melangkah ke pengembangan teknis lebih lanjut.

---

## 3. Cara Menjalankan atau Membuka MVP

1. Buka tautan prototipe klik Figma berikut melalui browser di laptop maupun ponsel: [Prototipe Klik Cyclo](TEMPEL_TAUTAN_PROTOTIPE_FIGMA_DI_SINI)
2. Pilih peran/alur yang ingin dicoba (mulai dari beranda warga, klik **Setor Sampah Sekarang**, unggah/pilih foto rongsok, pilih kategori sampah, isi patokan lokasi, lalu lanjutkan ke halaman **Status Penjemputan** untuk melihat nomor urut antrean).
3. Pastikan akses tautan diatur ke *Anyone with the link can view* agar dapat dibuka oleh penguji maupun pemeriksa (`sugacode`).

---

## 4. Definition of Done (DoD) Tim

Sebuah kartu hanya boleh dipindahkan ke kolom **Done** apabila seluruh syarat berikut terpenuhi:
- [ ] Alur klik pada prototipe Figma untuk kartu tersebut berjalan mulus dari awal hingga layar tujuan tanpa tombol mati.
- [ ] Tampilan dan alur sudah diuji sendiri di layar laptop dan ponsel serta sesuai dengan rancangan fitur Fase 1 MVP Cyclo.
- [ ] Perubahan pada repositori GitHub telah melalui *Pull Request*, mendapatkan komentar *review* dari minimal satu anggota tim, dan sudah di-*merge* ke `main`.
- [ ] Tidak ada API key, kata sandi, maupun data pribadi asli yang tersimpan di dalam berkas repositori.

---

## 5. Catatan Uji Pengguna

Pengujian dilakukan terhadap minimal 3 pengguna di luar tim tanpa bantuan selama mencoba tugas:

| Pengguna | Tugas | Berhasil? | Hambatan yang terlihat | Perbaikan yang direncanakan |
| :--- | :--- | :--- | :--- | :--- |
| P1 | Ajukan setor foto rongsok, pilih kategori & patokan lokasi, lalu cek nomor antrean | Ya/Tidak | *(Isi hasil pengamatan P1)* | *(Isi rencana perbaikan)* |
| P2 | Ajukan setor foto rongsok, pilih kategori & patokan lokasi, lalu cek nomor antrean | Ya/Tidak | *(Isi hasil pengamatan P2)* | *(Isi rencana perbaikan)* |
| P3 | Ajukan setor foto rongsok, pilih kategori & patokan lokasi, lalu cek nomor antrean | Ya/Tidak | *(Isi hasil pengamatan P3)* | *(Isi rencana perbaikan)* |

---

## 6. Hal yang Sengaja Belum Dibuat dan Alasannya

Beberapa fitur pada rancangan produk Cyclo sengaja belum dibuat pada versi MVP ini, yaitu:
- **Pelacakan peta GPS live:** Tidak dibuat karena membutuhkan biaya infrastruktur tinggi dan boros baterai, sedangkan MVP ini berfokus memvalidasi apakah sistem nomor antrean pintar dan patokan lokasi teks sudah cukup jelas bagi pengguna.
- **Notifikasi WhatsApp otomatis saat kurir mendekat (Fase 2):** Belum diimplementasikan karena membutuhkan integrasi API pihak ketiga yang berbayar dan berada di luar alur inti yang diuji pada Sprint ini.
- **Cetak surat tugas offline & pencairan saldo ke e-wallet (Fase 2):** Ditunda agar tim fokus menguji kelancaran alur dasar dari setor foto rongsok hingga konfirmasi penjemputan terlebih dahulu.
- **Dukungan multi-hub dan multi-armada antar kota (Fase 2 & Tahap Lanjutan):** Belum dibuat karena cakupan MVP dibatasi pada simulasi satu hub bank sampah/tempat rongsok terlebih dahulu.

---

## 7. Tautan Papan Kerja Tim

- Papan Kerja Scrum (Trello / Jira / Notion): [Papan Kerja Tim Cyclo](TEMPEL_TAUTAN_PAPAN_KERJA_DI_SINI)

---

## 8. Dokumentasi Alur Utama

Berikut tangkapan layar / rekaman layar yang memperlihatkan alur utama MVP Cyclo:

1. **Layar Beranda & Form Setor Rongsok (Foto, Kategori, Patokan Lokasi):**  
   `![Form Setor Rongsok](assets/screenshot-1-form-setor.png)` *(ganti dengan path gambar di repo atau tautan rekaman layar)*
2. **Layar Status Penjemputan & Nomor Antrean Pintar:**  
   `![Status Antrean](assets/screenshot-2-status-antrean.png)`
3. **Layar Validasi Admin & Tugas Rute Kurir:**  
   `![Validasi dan Kurir](assets/screenshot-3-admin-kurir.png)`
