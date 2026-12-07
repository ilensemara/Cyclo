"use client";

import { useMemo, useState } from "react";
import {
  MATERIAL,
  PEKERJA,
  type MaterialId,
  type PekerjaId,
  type Pesanan,
  hitungTotalTimbang,
  rupiah,
  urutkanAntreanPintar,
} from "@/lib/cyclo";

type Props = {
  daftarPesanan: Pesanan[];
  onMulaiJalan: (id: string) => void;
  onSelesaiBayar: (id: string, totalBerat: number, totalBayar: number) => void;
};

export function PekerjaFlow({ daftarPesanan, onMulaiJalan, onSelesaiBayar }: Props) {
  const [pekerjaId, setPekerjaId] = useState<PekerjaId>("mas-asep");
  const [tugasAktifId, setTugasAktifId] = useState<string | null>(null);
  const [timbangMap, setTimbangMap] = useState<Partial<Record<MaterialId, number>>>({});
  const [galatTimbang, setGalatTimbang] = useState<string | null>(null);
  const [infoPanggilan, setInfoPanggilan] = useState(false);
  const [infoKendala, setInfoKendala] = useState(false);
  const [hasilSelesai, setHasilSelesai] = useState<{
    namaWarga: string;
    totalBerat: number;
    totalBayar: number;
  } | null>(null);

  const pekerjaAktif = PEKERJA.find((p) => p.id === pekerjaId) ?? PEKERJA[0];
  const antrean = useMemo(
    () => urutkanAntreanPintar(daftarPesanan, pekerjaId),
    [daftarPesanan, pekerjaId]
  );
  const tugasSelesaiHariIni = useMemo(
    () =>
      daftarPesanan.filter(
        (item) => item.pekerjaId === pekerjaId && item.status === "selesai"
      ),
    [daftarPesanan, pekerjaId]
  );

  const tugasSedangTimbang =
    daftarPesanan.find((item) => item.id === tugasAktifId) ?? null;

  function bukaTimbang(pesanan: Pesanan) {
    onMulaiJalan(pesanan.id);
    const awal: Partial<Record<MaterialId, number>> = {};
    for (const matId of pesanan.materialIds) {
      awal[matId] = pesanan.beratRiil?.[matId] ?? 2;
    }
    setTimbangMap(awal);
    setGalatTimbang(null);
    setInfoPanggilan(false);
    setHasilSelesai(null);
    setTugasAktifId(pesanan.id);
  }

  function ubahBerat(matId: MaterialId, nilaiBaru: number) {
    const aman = Math.max(0, Number.isFinite(nilaiBaru) ? nilaiBaru : 0);
    setTimbangMap((prev) => ({ ...prev, [matId]: aman }));
    setGalatTimbang(null);
  }

  const ringkasanTimbang = useMemo(() => {
    if (!tugasSedangTimbang) return null;
    const items = tugasSedangTimbang.materialIds.map((materialId) => ({
      materialId,
      jumlah: timbangMap[materialId] ?? 0,
    }));
    try {
      return { ok: true as const, data: hitungTotalTimbang(items) };
    } catch (err) {
      return {
        ok: false as const,
        pesan: err instanceof Error ? err.message : "Input berat tidak valid.",
      };
    }
  }, [tugasSedangTimbang, timbangMap]);

  function selesaikanTunai() {
    if (!tugasSedangTimbang || !ringkasanTimbang) return;
    if (!ringkasanTimbang.ok) {
      setGalatTimbang(ringkasanTimbang.pesan);
      return;
    }
    const { totalBerat, totalBayar } = ringkasanTimbang.data;
    onSelesaiBayar(tugasSedangTimbang.id, totalBerat, totalBayar);
    setHasilSelesai({
      namaWarga: tugasSedangTimbang.namaWarga,
      totalBerat,
      totalBayar,
    });
    setTugasAktifId(null);
  }

  // Layar 10: Ringkasan Selesai & Lanjut ke Rumah Berikutnya
  if (hasilSelesai) {
    const tugasBerikutnya = antrean[0] ?? null;
    const totalKeluarHariIni = tugasSelesaiHariIni.reduce(
      (sum, item) => sum + (item.totalBayar ?? 0),
      0
    );

    return (
      <div className="flex flex-1 flex-col gap-4 px-4 pb-8">
        <div>
          <p className="text-xs font-medium text-forest">Pekerja Timbang Di Tempat</p>
          <h2 className="text-lg font-bold">Ringkasan Transaksi</h2>
        </div>

        <div className="rounded-2xl bg-forest p-5 text-center text-white shadow-sm">
          <div className="mx-auto grid size-12 place-items-center rounded-full bg-white text-xl font-bold text-forest">
            ✓
          </div>
          <h3 className="mt-3 text-lg font-extrabold">
            Selesai! {rupiah(hasilSelesai.totalBayar)} sudah dibayar tunai
          </h3>
          <p className="mt-1 text-xs text-emerald-100">
            Penjemputan di rumah {hasilSelesai.namaWarga} selesai dicatat.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-white p-3 text-center shadow-sm ring-1 ring-ink/5">
          <div>
            <p className="text-[11px] text-ink/55">Total Timbang</p>
            <p className="mt-0.5 text-sm font-extrabold">{hasilSelesai.totalBerat} kg</p>
          </div>
          <div>
            <p className="text-[11px] text-ink/55">Dibayar</p>
            <p className="mt-0.5 text-sm font-extrabold text-forest">
              {rupiah(hasilSelesai.totalBayar)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-ink/55">Status</p>
            <p className="mt-0.5 text-sm font-extrabold text-forest">Selesai</p>
          </div>
        </div>

        {tugasBerikutnya ? (
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
            <p className="text-xs font-bold text-forest uppercase">
              Tugas Penjemputan Selanjutnya
            </p>
            <h4 className="mt-1 text-base font-bold">{tugasBerikutnya.namaWarga}</h4>
            <p className="text-xs text-ink/70">{tugasBerikutnya.alamat}</p>
            <p className="mt-0.5 text-xs text-ink/55">
              Patokan: {tugasBerikutnya.patokan}
            </p>
            <button
              type="button"
              onClick={() => bukaTimbang(tugasBerikutnya)}
              className="mt-4 w-full rounded-xl bg-forest py-3 text-sm font-bold text-white transition hover:bg-forest-dark"
            >
              Lanjut ke Rumah {tugasBerikutnya.namaWarga}
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-mint-soft p-5 text-center ring-1 ring-forest/20">
            <h4 className="text-base font-bold text-forest-dark">Semua Tugas Selesai!</h4>
            <p className="mt-1 text-xs text-ink/75">
              Total tunai keluar hari ini: <strong>{rupiah(totalKeluarHariIni)}</strong> dari{" "}
              {tugasSelesaiHariIni.length} rumah.
            </p>
            <button
              type="button"
              onClick={() => setHasilSelesai(null)}
              className="mt-4 w-full rounded-xl bg-forest py-3 text-sm font-bold text-white"
            >
              Kembali ke Pangkalan Toko Berkah Jaya
            </button>
          </div>
        )}
      </div>
    );
  }

  // Layar 9: Pekerja Timbang Di Tempat
  if (tugasSedangTimbang) {
    return (
      <div className="flex flex-1 flex-col gap-4 px-4 pb-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-forest">Datang di Lokasi</p>
            <h2 className="text-lg font-bold">Pekerja Timbang Di Tempat</h2>
          </div>
          <button
            type="button"
            onClick={() => setTugasAktifId(null)}
            className="rounded-full border border-ink/15 px-3 py-1 text-xs font-medium"
          >
            Kembali
          </button>
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-mint-soft px-2.5 py-0.5 text-xs font-bold text-forest">
              {tugasSedangTimbang.nomorAntrean}
            </span>
            <button
              type="button"
              onClick={() => setInfoPanggilan((v) => !v)}
              className="rounded-full border border-forest/25 px-3 py-1 text-xs font-semibold text-forest"
            >
              Telepon Warga
            </button>
          </div>
          <h3 className="mt-2 text-base font-bold">{tugasSedangTimbang.namaWarga}</h3>
          <p className="text-xs text-ink/70">{tugasSedangTimbang.alamat}</p>
          <p className="mt-0.5 text-xs text-ink/60">
            Patokan: {tugasSedangTimbang.patokan}
          </p>
          {infoPanggilan && (
            <p className="mt-2 rounded-lg bg-mint-soft px-3 py-1.5 text-xs text-forest-dark">
              Simulasi panggilan: menghubungi {tugasSedangTimbang.namaWarga}...
            </p>
          )}
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
          <h3 className="text-sm font-bold">Timbang Riil</h3>
          <p className="mt-0.5 text-xs text-ink/60">
            Masukkan berat/volume sebenarnya sesuai timbangan di depan warga.
          </p>

          <div className="mt-3 flex flex-col gap-3">
            {tugasSedangTimbang.materialIds.map((matId) => {
              const mat = MATERIAL.find((m) => m.id === matId);
              if (!mat) return null;
              const jumlah = timbangMap[matId] ?? 0;
              const subtotal = jumlah * mat.harga;
              return (
                <div
                  key={matId}
                  className="flex items-center justify-between rounded-xl bg-mint p-3 ring-1 ring-ink/5"
                >
                  <div>
                    <p className="text-sm font-bold">{mat.nama}</p>
                    <p className="text-xs text-ink/60">
                      {rupiah(mat.harga)}/{mat.satuan}
                    </p>
                    <p className="mt-1 text-xs font-bold text-forest">
                      Subtotal: {rupiah(subtotal)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Kurangi berat ${mat.nama}`}
                      onClick={() => ubahBerat(matId, jumlah - 1)}
                      className="grid size-8 place-items-center rounded-lg bg-white text-sm font-bold ring-1 ring-ink/15"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={0}
                      value={jumlah}
                      onChange={(e) => ubahBerat(matId, Number(e.target.value))}
                      className="w-12 rounded-lg bg-white py-1 text-center text-sm font-bold ring-1 ring-ink/15"
                    />
                    <button
                      type="button"
                      aria-label={`Tambah berat ${mat.nama}`}
                      onClick={() => ubahBerat(matId, jumlah + 1)}
                      className="grid size-8 place-items-center rounded-lg bg-forest text-sm font-bold text-white"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 rounded-xl bg-mint-soft p-4 ring-1 ring-forest/20">
            <p className="text-[11px] font-bold text-forest uppercase">
              Total Dibayar ke Warga
            </p>
            <p className="mt-1 text-2xl font-extrabold text-forest-dark">
              {ringkasanTimbang?.ok ? rupiah(ringkasanTimbang.data.totalBayar) : "Rp 0"}
            </p>
          </div>

          {galatTimbang && (
            <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700 ring-1 ring-red-200">
              {galatTimbang}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={selesaikanTunai}
          className="w-full rounded-xl bg-forest py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-forest-dark"
        >
          Sudah Dibayar Tunai
        </button>
      </div>
    );
  }

  // Layar 8: Daftar Jemputan Pekerja (Smart Queue terjauh ke terdekat)
  return (
    <div className="flex flex-1 flex-col gap-4 px-4 pb-8">
      <div className="rounded-2xl bg-forest p-4 text-white shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs text-emerald-100">Kurir Lapangan · Smart Queue</p>
            <h1 className="text-lg font-bold">Halo, {pekerjaAktif.nama}</h1>
          </div>
          <select
            aria-label="Pilih akun pekerja"
            value={pekerjaId}
            onChange={(e) => setPekerjaId(e.target.value as PekerjaId)}
            className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold text-white outline-none"
          >
            {PEKERJA.map((p) => (
              <option key={p.id} value={p.id} className="text-ink">
                {p.nama}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl bg-white/15 p-2.5">
            <p className="text-emerald-100">Antrean Aktif</p>
            <p className="mt-0.5 text-base font-extrabold">{antrean.length} rumah</p>
          </div>
          <div className="rounded-xl bg-white/15 p-2.5">
            <p className="text-emerald-100">Selesai Hari Ini</p>
            <p className="mt-0.5 text-base font-extrabold">
              {tugasSelesaiHariIni.length} rumah
            </p>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Daftar Jemputan</h2>
          <span className="text-[11px] font-medium text-forest">
            Urut terjauh → terdekat
          </span>
        </div>

        {antrean.length === 0 ? (
          <div className="mt-2 rounded-2xl bg-white p-5 text-center text-xs text-ink/65 shadow-sm ring-1 ring-ink/5">
            Belum ada tugas jemputan untuk {pekerjaAktif.nama}. Tugaskan pesanan dari tab{" "}
            <strong>Pemilik Toko</strong>.
          </div>
        ) : (
          <div className="mt-2 flex flex-col gap-3">
            {antrean.map((item, idx) => {
              const pertama = idx === 0;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl bg-white p-4 shadow-sm ${
                    pertama ? "ring-2 ring-forest" : "ring-1 ring-ink/5"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-forest">
                      {pertama ? "Tugas Aktif (Prioritas 1)" : `Antrean ke-${idx + 1}`}
                    </span>
                    <span className="rounded-full bg-mint px-2.5 py-0.5 font-semibold text-ink/70">
                      {item.nomorAntrean} · {item.jarakKm} km
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold">{item.namaWarga}</h3>
                  <p className="text-xs text-ink/70">{item.alamat}</p>
                  <p className="mt-0.5 text-xs text-ink/55">Patokan: {item.patokan}</p>
                  <p className="mt-2 text-xs font-medium text-forest">
                    Material:{" "}
                    {item.materialIds
                      .map((m) => MATERIAL.find((x) => x.id === m)?.nama ?? m)
                      .join(" + ")}
                  </p>

                  <button
                    type="button"
                    onClick={() => bukaTimbang(item)}
                    className={`mt-3 w-full rounded-xl py-2.5 text-xs font-bold transition ${
                      pertama
                        ? "bg-forest text-white hover:bg-forest-dark"
                        : "bg-mint-soft text-forest hover:bg-forest hover:text-white"
                    }`}
                  >
                    {pertama ? "Mulai Jalan Sekarang" : "Timbang Di Lokasi"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => setInfoKendala((v) => !v)}
        className="rounded-2xl bg-amber-soft p-3.5 text-left text-xs text-amber-950 ring-1 ring-amber-200"
      >
        <p className="font-bold">Kendala di Lapangan? Hubungi Admin/Koordinator Lapak</p>
        {infoKendala && (
          <p className="mt-1 text-amber-900">
            Koordinator Rongsok Berkah Jaya siap membantu di 0811-2233-4455.
          </p>
        )}
      </button>
    </div>
  );
}
