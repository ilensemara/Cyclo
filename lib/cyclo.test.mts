import assert from "node:assert/strict";
import test from "node:test";
import {
  PERMINTAAN_AWAL,
  type Pesanan,
  cariZonaPatokan,
  formatRingkasanMuatan,
  hitungPerkiraanPendapatan,
  hitungPosisiAntrean,
  hitungTotalTimbang,
  promosikanKloterJikaPerlu,
  rupiah,
  urutkanAntreanPintar,
  validasiFoto,
  validasiPengajuan,
} from "./cyclo.ts";

test("hitungPerkiraanPendapatan menghasilkan kisaran untuk Botol Plastik dan Kaleng", () => {
  const hasil = hitungPerkiraanPendapatan(["botol-plastik", "kaleng"]);
  assert.equal(hasil.min, 20_000);
  assert.equal(hasil.max, 40_000);
});

test("hitungPerkiraanPendapatan menyesuaikan kisaran berdasarkan skala volume warga", () => {
  const kecil = hitungPerkiraanPendapatan(["kardus", "botol-plastik"], "kecil");
  const besar = hitungPerkiraanPendapatan(["kardus", "botol-plastik"], "besar");
  assert.ok(besar.min > kecil.min);
  assert.ok(besar.max > kecil.max);
});

test("hitungPerkiraanPendapatan menolak pilihan material kosong", () => {
  assert.throws(() => hitungPerkiraanPendapatan([]), /minimal satu jenis material/);
});

test("hitungTotalTimbang menghitung 4 kg Botol Plastik + 2 kg Kaleng = 6 kg, Rp 38.000", () => {
  const hasil = hitungTotalTimbang([
    { materialId: "botol-plastik", jumlah: 4 },
    { materialId: "kaleng", jumlah: 2 },
  ]);
  assert.equal(hasil.totalBerat, 6);
  assert.equal(hasil.totalBeratKg, 6);
  assert.equal(hasil.totalVolumeLiter, 0);
  assert.equal(hasil.totalBayar, 38_000);
});

test("hitungTotalTimbang mendukung berat desimal dan memisahkan kg serta liter", () => {
  const hasil = hitungTotalTimbang([
    { materialId: "kardus", jumlah: 1.5 },
    { materialId: "minyak-jelantah", jumlah: 2.5 },
  ]);
  assert.equal(hasil.totalBeratKg, 1.5);
  assert.equal(hasil.totalVolumeLiter, 2.5);
  assert.equal(hasil.totalBayar, 13_000);
  assert.equal(
    formatRingkasanMuatan(hasil.totalBeratKg, hasil.totalVolumeLiter),
    "1.5 kg + 2.5 liter"
  );
});

test("hitungTotalTimbang menolak berat negatif atau seluruhnya nol", () => {
  assert.throws(
    () => hitungTotalTimbang([{ materialId: "kardus", jumlah: -2 }]),
    /negatif/
  );
  assert.throws(
    () => hitungTotalTimbang([{ materialId: "kardus", jumlah: 0 }]),
    /minimal satu material/
  );
});

test("urutkanAntreanPintar mengurutkan dari titik terjauh ke terdekat", () => {
  const rute = urutkanAntreanPintar(PERMINTAAN_AWAL, "mas-asep");
  assert.equal(rute.length, 2);
  assert.equal(rute[0].namaWarga, "Pak Herman Kusuma");
  assert.equal(rute[1].namaWarga, "Pak Budi Santoso");
});

test("urutkanAntreanPintar menjaga kloter aktif tidak disela kloter berikutnya & mempromosikan saat habis", () => {
  const daftar: Pesanan[] = [
    ...PERMINTAAN_AWAL,
    {
      id: "1029",
      nomorAntrean: "#19 - 1029",
      namaWarga: "Ibu Sari Ujung",
      alamat: "Jl. Dahlia No. 99",
      patokan: "Dekat tugu batas desa",
      jarakKm: 3.9,
      materialIds: ["kardus"],
      estimasiMin: 10_000,
      estimasiMax: 20_000,
      status: "ditugaskan",
      kloter: "berikutnya",
      pekerjaId: "mas-asep",
    },
  ];

  const rute = urutkanAntreanPintar(daftar, "mas-asep");
  assert.equal(rute.length, 3);
  assert.equal(rute[0].id, "1023");
  assert.equal(rute[1].id, "1022");
  assert.equal(rute[2].id, "1029");

  const posisi = hitungPosisiAntrean(daftar, "1022");
  assert.equal(posisi?.urutan, 2);
  assert.equal(posisi?.totalRute, 3);

  const setelahKloterAktifSelesai = daftar.map((p) =>
    p.kloter === "aktif" ? { ...p, status: "selesai" as const } : p
  );
  const dipromosikan = promosikanKloterJikaPerlu(setelahKloterAktifSelesai, "mas-asep");
  const item1029 = dipromosikan.find((p) => p.id === "1029");
  assert.equal(item1029?.kloter, "aktif");
});

test("cariZonaPatokan mengembalikan referensi jarak tanpa GPS", () => {
  const zona = cariZonaPatokan("zona-dahlia");
  assert.equal(zona.jarakReferensiKm, 3.4);
});

test("validasiFoto hanya menerima gambar maksimal 5 MB", () => {
  assert.equal(validasiFoto({ type: "image/jpeg", size: 2048 }), null);
  assert.match(validasiFoto({ type: "application/pdf", size: 2048 }) ?? "", /gambar/);
  assert.match(validasiFoto({ type: "image/png", size: 6 * 1024 * 1024 }) ?? "", /5 MB/);
});

test("validasiPengajuan menolak alamat, patokan, atau telepon tidak valid", () => {
  assert.match(validasiPengajuan("", "Depan pos", ["kardus"]) ?? "", /alamat/i);
  assert.match(validasiPengajuan("Jl. Melati No. 4", "", ["kardus"]) ?? "", /patokan/i);
  assert.match(
    validasiPengajuan("Jl. Melati No. 4", "Depan pos", ["kardus"], {
      namaWarga: "Ibu Rina",
      teleponWarga: "123",
    }) ?? "",
    /nomor HP/i
  );
  assert.equal(
    validasiPengajuan("Jl. Melati No. 4", "Depan pos ronda", ["kardus"], {
      namaWarga: "Ibu Rina",
      teleponWarga: "0812-3456-7890",
    }),
    null
  );
});

test("format rupiah", () => {
  assert.equal(rupiah(38_000), "Rp 38.000");
});
