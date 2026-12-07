import assert from "node:assert/strict";
import test from "node:test";
import {
  PERMINTAAN_AWAL,
  hitungPerkiraanPendapatan,
  hitungTotalTimbang,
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

test("hitungPerkiraanPendapatan menolak pilihan material kosong", () => {
  assert.throws(() => hitungPerkiraanPendapatan([]), /minimal satu jenis material/);
});

test("hitungTotalTimbang menghitung 4 kg Botol Plastik + 2 kg Kaleng = 6 kg, Rp 38.000", () => {
  const hasil = hitungTotalTimbang([
    { materialId: "botol-plastik", jumlah: 4 },
    { materialId: "kaleng", jumlah: 2 },
  ]);
  assert.equal(hasil.totalBerat, 6);
  assert.equal(hasil.totalBayar, 38_000);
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

test("validasiFoto hanya menerima gambar maksimal 5 MB", () => {
  assert.equal(validasiFoto({ type: "image/jpeg", size: 2048 }), null);
  assert.match(validasiFoto({ type: "application/pdf", size: 2048 }) ?? "", /gambar/);
  assert.match(validasiFoto({ type: "image/png", size: 6 * 1024 * 1024 }) ?? "", /5 MB/);
});

test("validasiPengajuan menolak alamat atau patokan kosong", () => {
  assert.match(validasiPengajuan("", "Depan pos", ["kardus"]) ?? "", /alamat/i);
  assert.match(validasiPengajuan("Jl. Melati No. 4", "", ["kardus"]) ?? "", /patokan/i);
  assert.equal(
    validasiPengajuan("Jl. Melati No. 4", "Depan pos ronda", ["kardus"]),
    null
  );
});

test("format rupiah", () => {
  assert.equal(rupiah(38_000), "Rp 38.000");
});
