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
  telepon: string;
  area: string;
};

export type StatusPesanan = "baru" | "ditugaskan" | "dijemput" | "selesai" | "ditolak";

export type Pesanan = {
  id: string;
  nomorAntrean: string;
  namaWarga: string;
  alamat: string;
  patokan: string;
  jarakKm: number;
  materialIds: MaterialId[];
  estimasiMin: number;
  estimasiMax: number;
  status: StatusPesanan;
  pekerjaId?: PekerjaId;
  namaFoto?: string | null;
  beratRiil?: Partial<Record<MaterialId, number>>;
  totalBerat?: number;
  totalBayar?: number;
};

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

// Data contoh untuk MVP satu hub tanpa backend/GPS live.
export const PEKERJA: Pekerja[] = [
  {
    id: "mas-asep",
    nama: "Mas Asep",
    peran: "Pekerja Lapangan · Motor Bak",
    telepon: "0812-3456-7890",
    area: "Kelurahan Melati & Sekitarnya",
  },
  {
    id: "mas-boni",
    nama: "Mas Boni",
    peran: "Pekerja Lapangan · Pick Up",
    telepon: "0813-9876-5432",
    area: "Jl. Mawar & Dahlia",
  },
];

export const PERMINTAAN_AWAL: Pesanan[] = [
  {
    id: "1021",
    nomorAntrean: "#19 - 1021",
    namaWarga: "Ibu Rina Marlina",
    alamat: "Jl. Melati No. 4, RT 02/RW 04",
    patokan: "Depan gapura Jl Melati, samping pos ronda",
    jarakKm: 2.8,
    materialIds: ["botol-plastik", "kaleng"],
    estimasiMin: 20_000,
    estimasiMax: 40_000,
    status: "baru",
    beratRiil: { "botol-plastik": 4, kaleng: 2 },
  },
  {
    id: "1022",
    nomorAntrean: "#19 - 1022",
    namaWarga: "Pak Budi Santoso",
    alamat: "Jl. Mawar No. 12",
    patokan: "Pagar besi hitam, depan pohon mangga besar",
    jarakKm: 1.6,
    materialIds: ["besi"],
    estimasiMin: 15_000,
    estimasiMax: 25_000,
    status: "ditugaskan",
    pekerjaId: "mas-asep",
    beratRiil: { besi: 5 },
  },
  {
    id: "1023",
    nomorAntrean: "#19 - 1023",
    namaWarga: "Pak Herman Kusuma",
    alamat: "Jl. Dahlia No. 14",
    patokan: "Pagar kayu cokelat, samping pos ronda",
    jarakKm: 3.4,
    materialIds: ["kardus"],
    estimasiMin: 15_000,
    estimasiMax: 20_000,
    status: "ditugaskan",
    pekerjaId: "mas-asep",
    beratRiil: { kardus: 8 },
  },
];

function bulatkanLimaRibu(nilai: number): number {
  return Math.max(5_000, Math.round(nilai / 5_000) * 5_000);
}

/** Hitung kisaran perkiraan pendapatan berdasarkan material yang dipilih warga. */
export function hitungPerkiraanPendapatan(materialIds: MaterialId[]): {
  min: number;
  max: number;
} {
  if (materialIds.length === 0) {
    throw new Error("Pilih minimal satu jenis material terlebih dahulu.");
  }

  let totalHargaSatuan = 0;
  for (const id of materialIds) {
    const material = MATERIAL.find((item) => item.id === id);
    if (!material) {
      throw new Error(`Material tidak dikenal: ${id}`);
    }
    totalHargaSatuan += material.harga;
  }

  const min = bulatkanLimaRibu(totalHargaSatuan * 1.4);
  const max = Math.max(min + 5_000, bulatkanLimaRibu(totalHargaSatuan * 2.5));
  return { min, max };
}

export type ItemTimbang = {
  materialId: MaterialId;
  jumlah: number;
};

/** Hitung total berat/volume dan total bayar tunai saat pekerja menimbang di lokasi. */
export function hitungTotalTimbang(items: ItemTimbang[]) {
  if (items.length === 0) {
    throw new Error("Daftar timbangan tidak boleh kosong.");
  }

  let totalBerat = 0;
  let totalBayar = 0;

  const rincian = items.map((item) => {
    if (!Number.isFinite(item.jumlah) || item.jumlah < 0) {
      throw new Error("Berat atau volume tidak boleh bernilai negatif.");
    }
    const material = MATERIAL.find((m) => m.id === item.materialId);
    if (!material) {
      throw new Error(`Material tidak dikenal: ${item.materialId}`);
    }
    const subtotal = item.jumlah * material.harga;
    totalBerat += item.jumlah;
    totalBayar += subtotal;
    return {
      material,
      jumlah: item.jumlah,
      subtotal,
    };
  });

  if (totalBerat <= 0) {
    throw new Error("Masukkan berat atau volume minimal satu material.");
  }

  return {
    rincian,
    totalBerat,
    totalBayar,
  };
}

/** Urutkan daftar jemputan pekerja dari titik terjauh ke terdekat (Smart Queue). */
export function urutkanAntreanPintar(daftar: Pesanan[], pekerjaId: PekerjaId): Pesanan[] {
  return daftar
    .filter(
      (item) =>
        item.pekerjaId === pekerjaId &&
        (item.status === "ditugaskan" || item.status === "dijemput")
    )
    .sort((a, b) => {
      if (a.status === "dijemput" && b.status !== "dijemput") return -1;
      if (b.status === "dijemput" && a.status !== "dijemput") return 1;
      return b.jarakKm - a.jarakKm;
    });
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
  materialIds: MaterialId[]
): string | null {
  if (materialIds.length === 0) {
    return "Pilih minimal satu material yang ada di foto.";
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
