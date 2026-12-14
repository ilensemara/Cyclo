export type MaterialId =
  | "kardus"
  | "kertas"
  | "botol-plastik"
  | "besi"
  | "kaleng"
  | "minyak-jelantah";

export type Material = {
  id: MaterialId;
  nama: string;
  harga: number;
  satuan: "kg" | "liter";
  keterangan: string;
};

export type PekerjaId = "mas-asep" | "mas-boni";

export type Pekerja = {
  id: PekerjaId;
  nama: string;
  peran: string;
  armada: string;
  kapasitasKg: number;
  modalTunai: number;
  telepon: string;
  area: string;
};

export type ZonaId =
  | "zona-dahlia"
  | "zona-melati"
  | "zona-kenanga"
  | "zona-mawar"
  | "zona-anggrek";

export type ZonaPatokan = {
  id: ZonaId;
  nama: string;
  koridor: string;
  jarakReferensiKm: number;
};

export type SkalaVolumeId = "kecil" | "sedang" | "besar";

export type SkalaVolume = {
  id: SkalaVolumeId;
  label: string;
  deskripsi: string;
  pengaliMin: number;
  pengaliMax: number;
};

export type KloterAntrean = "aktif" | "berikutnya";

export type StatusPesanan =
  | "baru"
  | "ditugaskan"
  | "dijemput"
  | "selesai"
  | "ditolak"
  | "kendala"
  | "dibatalkan";

export type Pesanan = {
  id: string;
  nomorAntrean: string;
  namaWarga: string;
  teleponWarga?: string;
  zonaId?: ZonaId;
  alamat: string;
  patokan: string;
  waktuJemput?: string;
  skalaVolume?: SkalaVolumeId;
  jarakKm: number;
  materialIds: MaterialId[];
  estimasiMin: number;
  estimasiMax: number;
  status: StatusPesanan;
  kloter?: KloterAntrean;
  pekerjaId?: PekerjaId;
  namaFoto?: string | null;
  fotoDataUrl?: string | null;
  alasanPenolakan?: string;
  catatanKendala?: string;
  beratRiil?: Partial<Record<MaterialId, number>>;
  totalBerat?: number;
  totalBeratKg?: number;
  totalVolumeLiter?: number;
  totalBayar?: number;
  waktuDibuat?: string;
};

export const ZONA_PATOKAN: ZonaPatokan[] = [
  {
    id: "zona-dahlia",
    nama: "Zona Ujung · Dahlia",
    koridor: "Jl. Dahlia, Perumahan Asri & Ujung Timur",
    jarakReferensiKm: 3.4,
  },
  {
    id: "zona-melati",
    nama: "Zona Tengah · Melati",
    koridor: "Kelurahan Melati, Gapura & Pos Ronda RW 04",
    jarakReferensiKm: 2.8,
  },
  {
    id: "zona-kenanga",
    nama: "Zona Balai Desa · Kenanga",
    koridor: "Jl. Kenanga, Balai Desa & Sekitar Lapangan",
    jarakReferensiKm: 2.2,
  },
  {
    id: "zona-mawar",
    nama: "Zona Dekat · Mawar",
    koridor: "Jl. Mawar, Gang Masjid & Pertokoan",
    jarakReferensiKm: 1.6,
  },
  {
    id: "zona-anggrek",
    nama: "Zona Lingkar Lapak · Anggrek",
    koridor: "Jl. Anggrek & Sekitar Pangkalan Berkah Jaya",
    jarakReferensiKm: 0.9,
  },
];

export const SKALA_VOLUME: SkalaVolume[] = [
  {
    id: "kecil",
    label: "Sedikit (±1–3 kg)",
    deskripsi: "1–2 kantong kresek atau kardus kecil",
    pengaliMin: 0.7,
    pengaliMax: 1.3,
  },
  {
    id: "sedang",
    label: "Sedang (±4–8 kg)",
    deskripsi: "1 karung sedang atau tumpukan kardus lipat",
    pengaliMin: 1.4,
    pengaliMax: 2.5,
  },
  {
    id: "besar",
    label: "Banyak (±10–20 kg)",
    deskripsi: "2+ karung besar / gudang rumah bersih-bersih",
    pengaliMin: 3.0,
    pengaliMax: 5.5,
  },
];

export const ALASAN_TOLAK_STANDAR: string[] = [
  "Sampah terlihat masih tercampur sampah basah/organik",
  "Foto terlalu gelap/buram sehingga material sulit diverifikasi",
  "Lokasi penjemputan berada di luar jangkauan rute lapak",
  "Patokan alamat kurang jelas, mohon dilengkapi dan ajukan ulang",
];

export const MATERIAL: Material[] = [
  {
    id: "kardus",
    nama: "Kardus",
    harga: 2_000,
    satuan: "kg",
    keterangan: "Kardus kering & terlipat rapi",
  },
  {
    id: "kertas",
    nama: "Kertas & Koran",
    harga: 1_500,
    satuan: "kg",
    keterangan: "Koran, buku bekas, kertas HVS",
  },
  {
    id: "botol-plastik",
    nama: "Botol Plastik",
    harga: 3_500,
    satuan: "kg",
    keterangan: "Botol air mineral & gelas plastik bersih",
  },
  {
    id: "besi",
    nama: "Besi",
    harga: 4_000,
    satuan: "kg",
    keterangan: "Besi tua, pipa, seng tebal",
  },
  {
    id: "kaleng",
    nama: "Kaleng & Aluminium",
    harga: 12_000,
    satuan: "kg",
    keterangan: "Kaleng minuman & aluminium bekas",
  },
  {
    id: "minyak-jelantah",
    nama: "Minyak Jelantah",
    harga: 4_000,
    satuan: "liter",
    keterangan: "Dikemas dalam jeriken/botol tertutup",
  },
];

export const PEKERJA: Pekerja[] = [
  {
    id: "mas-asep",
    nama: "Mas Asep",
    peran: "Pekerja Lapangan · Motor Bak",
    armada: "Motor Bak Roda Tiga",
    kapasitasKg: 100,
    modalTunai: 350_000,
    telepon: "0812-3456-7890",
    area: "Zona Dahlia, Melati & Mawar",
  },
  {
    id: "mas-boni",
    nama: "Mas Boni",
    peran: "Pekerja Lapangan · Pick Up",
    armada: "Mobil Pick Up Bak Terbuka",
    kapasitasKg: 350,
    modalTunai: 750_000,
    telepon: "0813-9876-5432",
    area: "Semua Zona · Muatan Besar",
  },
];

/** Buat SVG ilustrasi ringan sebagai foto contoh agar Admin & Kurir tetap melihat visual rongsok. */
export const FOTO_CONTOH_DATA_URL =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 260">
      <rect width="480" height="260" fill="#e6f4ec"/>
      <rect x="24" y="24" width="432" height="212" rx="18" fill="#ffffff" stroke="#156d3f" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="56" y="76" width="110" height="118" rx="12" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
      <text x="111" y="132" font-family="sans-serif" font-size="14" font-weight="bold" fill="#92400e" text-anchor="middle">Kardus</text>
      <text x="111" y="152" font-family="sans-serif" font-size="11" fill="#92400e" text-anchor="middle">Terlipat Rapi</text>
      <rect x="186" y="64" width="110" height="130" rx="12" fill="#dcfce7" stroke="#156d3f" stroke-width="2"/>
      <text x="241" y="126" font-family="sans-serif" font-size="14" font-weight="bold" fill="#156d3f" text-anchor="middle">Botol Plastik</text>
      <text x="241" y="146" font-family="sans-serif" font-size="11" fill="#156d3f" text-anchor="middle">Bersih &amp; Kering</text>
      <rect x="316" y="88" width="108" height="106" rx="12" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
      <text x="370" y="138" font-family="sans-serif" font-size="14" font-weight="bold" fill="#0369a1" text-anchor="middle">Kaleng</text>
      <text x="370" y="156" font-family="sans-serif" font-size="11" fill="#0369a1" text-anchor="middle">Terpilah</text>
      <text x="240" y="48" font-family="sans-serif" font-size="12" font-weight="bold" fill="#12261c" text-anchor="middle">Contoh Foto Rongsok Terpilah di Teras Rumah</text>
    </svg>`
  );

export const PERMINTAAN_AWAL: Pesanan[] = [
  {
    id: "1021",
    nomorAntrean: "#19 - 1021",
    namaWarga: "Ibu Rina Marlina",
    teleponWarga: "0812-8899-1021",
    zonaId: "zona-melati",
    alamat: "Jl. Melati No. 4, RT 02/RW 04",
    patokan: "Depan gapura Jl Melati, samping pos ronda",
    waktuJemput: "Pagi (08.00 - 11.00)",
    skalaVolume: "sedang",
    jarakKm: 2.8,
    materialIds: ["botol-plastik", "kaleng"],
    estimasiMin: 20_000,
    estimasiMax: 40_000,
    status: "baru",
    namaFoto: "botol-dan-kaleng-terpilah.jpg",
    fotoDataUrl: FOTO_CONTOH_DATA_URL,
  },
  {
    id: "1022",
    nomorAntrean: "#19 - 1022",
    namaWarga: "Pak Budi Santoso",
    teleponWarga: "0813-7766-1022",
    zonaId: "zona-mawar",
    alamat: "Jl. Mawar No. 12",
    patokan: "Pagar besi hitam, depan pohon mangga besar",
    waktuJemput: "Siang (11.00 - 14.00)",
    skalaVolume: "sedang",
    jarakKm: 1.6,
    materialIds: ["besi"],
    estimasiMin: 15_000,
    estimasiMax: 25_000,
    status: "ditugaskan",
    kloter: "aktif",
    pekerjaId: "mas-asep",
    namaFoto: "besi-tua-pagar.jpg",
    fotoDataUrl: FOTO_CONTOH_DATA_URL,
  },
  {
    id: "1023",
    nomorAntrean: "#19 - 1023",
    namaWarga: "Pak Herman Kusuma",
    teleponWarga: "0857-4433-1023",
    zonaId: "zona-dahlia",
    alamat: "Jl. Dahlia No. 14",
    patokan: "Pagar kayu cokelat, samping pos ronda timur",
    waktuJemput: "Pagi (08.00 - 11.00)",
    skalaVolume: "besar",
    jarakKm: 3.4,
    materialIds: ["kardus"],
    estimasiMin: 15_000,
    estimasiMax: 20_000,
    status: "ditugaskan",
    kloter: "aktif",
    pekerjaId: "mas-asep",
    namaFoto: "tumpukan-kardus-toko.jpg",
    fotoDataUrl: FOTO_CONTOH_DATA_URL,
  },
];

function bulatkanLimaRibu(nilai: number): number {
  return Math.max(5_000, Math.round(nilai / 5_000) * 5_000);
}

/** Ambil objek zona patokan berdasarkan ID. */
export function cariZonaPatokan(zonaId?: ZonaId): ZonaPatokan {
  return (
    ZONA_PATOKAN.find((z) => z.id === zonaId) ??
    ZONA_PATOKAN.find((z) => z.id === "zona-melati")!
  );
}

/** Hitung kisaran perkiraan pendapatan berdasarkan material & skala volume yang dipilih warga. */
export function hitungPerkiraanPendapatan(
  materialIds: MaterialId[],
  skalaId: SkalaVolumeId = "sedang",
  daftarMaterial: Material[] = MATERIAL
): {
  min: number;
  max: number;
} {
  if (materialIds.length === 0) {
    throw new Error("Pilih minimal satu jenis material terlebih dahulu.");
  }

  const skala =
    SKALA_VOLUME.find((item) => item.id === skalaId) ?? SKALA_VOLUME[1];

  let totalHargaSatuan = 0;
  for (const id of materialIds) {
    const material = daftarMaterial.find((item) => item.id === id);
    if (!material) {
      throw new Error(`Material tidak dikenal: ${id}`);
    }
    totalHargaSatuan += material.harga;
  }

  const min = bulatkanLimaRibu(totalHargaSatuan * skala.pengaliMin);
  const max = Math.max(
    min + 5_000,
    bulatkanLimaRibu(totalHargaSatuan * skala.pengaliMax)
  );
  return { min, max };
}

export type ItemTimbang = {
  materialId: MaterialId;
  jumlah: number;
};

/** Hitung total berat (kg), volume (liter), dan total bayar tunai saat pekerja menimbang di lokasi. */
export function hitungTotalTimbang(
  items: ItemTimbang[],
  daftarMaterial: Material[] = MATERIAL
) {
  if (items.length === 0) {
    throw new Error("Daftar timbangan tidak boleh kosong.");
  }

  let totalBerat = 0;
  let totalBeratKg = 0;
  let totalVolumeLiter = 0;
  let totalBayar = 0;

  const rincian = items.map((item) => {
    if (!Number.isFinite(item.jumlah) || item.jumlah < 0) {
      throw new Error("Berat atau volume tidak boleh bernilai negatif.");
    }
    const material = daftarMaterial.find((m) => m.id === item.materialId);
    if (!material) {
      throw new Error(`Material tidak dikenal: ${item.materialId}`);
    }
    const jumlahBulat = Math.round(item.jumlah * 100) / 100;
    const subtotal = Math.round(jumlahBulat * material.harga);
    totalBerat = Math.round((totalBerat + jumlahBulat) * 100) / 100;
    if (material.satuan === "liter") {
      totalVolumeLiter = Math.round((totalVolumeLiter + jumlahBulat) * 100) / 100;
    } else {
      totalBeratKg = Math.round((totalBeratKg + jumlahBulat) * 100) / 100;
    }
    totalBayar += subtotal;
    return {
      material,
      jumlah: jumlahBulat,
      subtotal,
    };
  });

  if (totalBerat <= 0) {
    throw new Error("Masukkan berat atau volume minimal satu material.");
  }

  return {
    rincian,
    totalBerat,
    totalBeratKg,
    totalVolumeLiter,
    totalBayar,
  };
}

/** Format ringkasan muatan dengan pemisahan satuan kg dan liter yang akurat. */
export function formatRingkasanMuatan(
  totalBeratKg?: number,
  totalVolumeLiter?: number,
  fallbackTotalBerat?: number
): string {
  const kg = totalBeratKg ?? 0;
  const liter = totalVolumeLiter ?? 0;
  if (kg > 0 && liter > 0) {
    return `${kg} kg + ${liter} liter`;
  }
  if (liter > 0) {
    return `${liter} liter`;
  }
  if (kg > 0) {
    return `${kg} kg`;
  }
  return `${fallbackTotalBerat ?? 0} kg`;
}

/** Cek apakah kurir sedang berada di tengah perjalanan rute aktif. */
export function kurirSedangJalan(daftar: Pesanan[], pekerjaId: PekerjaId): boolean {
  return daftar.some(
    (item) => item.pekerjaId === pekerjaId && item.status === "dijemput"
  );
}

/**
 * Urutkan daftar jemputan pekerja dari titik terjauh ke terdekat (Smart Queue).
 * - Pesanan berstatus "dijemput" selalu berada di urutan paling atas.
 * - Pesanan kloter "aktif" didahulukan sebelum kloter "berikutnya" agar kurir
 *   yang sedang menyapu rute menuju lapak tidak dipaksa putar balik menjauh.
 */
export function urutkanAntreanPintar(
  daftar: Pesanan[],
  pekerjaId: PekerjaId,
  hanyaKloter?: KloterAntrean
): Pesanan[] {
  return daftar
    .filter((item) => {
      if (item.pekerjaId !== pekerjaId) return false;
      if (item.status !== "ditugaskan" && item.status !== "dijemput") return false;
      const kloterItem: KloterAntrean = item.kloter ?? "aktif";
      if (hanyaKloter && kloterItem !== hanyaKloter) return false;
      return true;
    })
    .sort((a, b) => {
      if (a.status === "dijemput" && b.status !== "dijemput") return -1;
      if (b.status === "dijemput" && a.status !== "dijemput") return 1;
      const kloterA = a.kloter ?? "aktif";
      const kloterB = b.kloter ?? "aktif";
      if (kloterA !== kloterB) {
        return kloterA === "aktif" ? -1 : 1;
      }
      return b.jarakKm - a.jarakKm;
    });
}

/** Promosikan kloter "berikutnya" menjadi "aktif" jika seluruh tugas kloter aktif kurir sudah habis. */
export function promosikanKloterJikaPerlu(
  daftar: Pesanan[],
  pekerjaId: PekerjaId
): Pesanan[] {
  const masihAdaKloterAktif = daftar.some(
    (item) =>
      item.pekerjaId === pekerjaId &&
      (item.status === "ditugaskan" || item.status === "dijemput") &&
      (item.kloter ?? "aktif") === "aktif"
  );
  if (masihAdaKloterAktif) return daftar;

  return daftar.map((item) =>
    item.pekerjaId === pekerjaId &&
    item.status === "ditugaskan" &&
    item.kloter === "berikutnya"
      ? { ...item, kloter: "aktif" }
      : item
  );
}

/** Hitung posisi antrean nyata suatu pesanan di dalam rute Smart Queue kurirnya. */
export function hitungPosisiAntrean(
  daftar: Pesanan[],
  pesananId: string
): {
  urutan: number;
  totalRute: number;
  kloter: KloterAntrean;
  pekerja: Pekerja;
} | null {
  const target = daftar.find((p) => p.id === pesananId);
  if (
    !target ||
    !target.pekerjaId ||
    (target.status !== "ditugaskan" && target.status !== "dijemput")
  ) {
    return null;
  }
  const pekerja = PEKERJA.find((p) => p.id === target.pekerjaId);
  if (!pekerja) return null;

  const rute = urutkanAntreanPintar(daftar, target.pekerjaId);
  const idx = rute.findIndex((p) => p.id === pesananId);
  if (idx === -1) return null;

  return {
    urutan: idx + 1,
    totalRute: rute.length,
    kloter: target.kloter ?? "aktif",
    pekerja,
  };
}

/** Validasi file foto sampah sebelum diproses. */
export function validasiFoto(file: { type: string; size: number }): string | null {
  if (!file.type.startsWith("image/")) {
    return "File harus berupa gambar (JPG atau PNG).";
  }
  if (file.size > 5 * 1024 * 1024) {
    return "Ukuran foto maksimal 5 MB.";
  }
  return null;
}

/** Validasi input pengajuan penjemputan warga. */
export function validasiPengajuan(
  alamat: string,
  patokan: string,
  materialIds: MaterialId[],
  opsi?: { namaWarga?: string; teleponWarga?: string }
): string | null {
  if (materialIds.length === 0) {
    return "Pilih minimal satu material yang ada di foto.";
  }
  if (opsi?.namaWarga !== undefined && opsi.namaWarga.trim().length < 2) {
    return "Isi nama warga minimal 2 karakter.";
  }
  if (opsi?.teleponWarga !== undefined) {
    const digit = opsi.teleponWarga.replace(/\D/g, "");
    if (digit.length < 9 || digit.length > 15) {
      return "Isi nomor HP/WhatsApp aktif yang valid (9–15 digit) agar kurir mudah menghubungi.";
    }
  }
  if (alamat.trim().length < 5) {
    return "Isi alamat penjemputan minimal 5 karakter.";
  }
  if (patokan.trim().length < 3) {
    return "Isi patokan rumah agar kurir mudah menemukan lokasi.";
  }
  return null;
}

export function rupiah(nilai: number): string {
  return `Rp ${nilai.toLocaleString("id-ID")}`;
}
