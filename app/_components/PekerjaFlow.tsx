"use client";

import { useMemo, useState } from "react";
import {
  PEKERJA,
  type Material,
  type MaterialId,
  type PekerjaId,
  type Pesanan,
  cariZonaPatokan,
  formatRingkasanMuatan,
  hitungTotalTimbang,
  rupiah,
  urutkanAntreanPintar,
} from "@/lib/cyclo";

const PILIHAN_KENDALA = [
  "Warga sedang tidak berada di rumah saat kurir tiba",
  "Rumah/patokan tidak ditemukan setelah dihubungi",
  "Sampah ternyata masih bercampur sampah basah, ditunda dulu",
];

type ModeKunjungan = "perjalanan" | "timbang";

type Props = {
  daftarPesanan: Pesanan[];
  daftarMaterial: Material[];
  onMulaiJalan: (id: string) => void;
  onBatalkanJalan: (id: string) => void;
  onLaporkanKendala: (id: string, catatan: string) => void;
  onSelesaiBayar: (
    id: string,
    payload: {
      beratRiil: Partial<Record<MaterialId, number>>;
      materialIds: MaterialId[];
      totalBerat: number;
      totalBeratKg: number;
      totalVolumeLiter: number;
      totalBayar: number;
    }
  ) => void;
};

export function PekerjaFlow({
  daftarPesanan,
  daftarMaterial,
  onMulaiJalan,
  onBatalkanJalan,
  onLaporkanKendala,
  onSelesaiBayar,
}: Props) {
  const [pekerjaId, setPekerjaId] = useState<PekerjaId>("mas-asep");
  const [tugasAktifId, setTugasAktifId] = useState<string | null>(null);
  const [modeKunjungan, setModeKunjungan] = useState<ModeKunjungan>("perjalanan");
  const [materialTimbangIds, setMaterialTimbangIds] = useState<MaterialId[]>([]);
  const [timbangMap, setTimbangMap] = useState<Partial<Record<MaterialId, number>>>(
    {}
  );
  const [galatTimbang, setGalatTimbang] = useState<string | null>(null);
  const [infoPanggilan, setInfoPanggilan] = useState(false);
  const [bukaFormKendala, setBukaFormKendala] = useState(false);
  const [pilihanKendala, setPilihanKendala] = useState(PILIHAN_KENDALA[0]);
  const [infoKoordinator, setInfoKoordinator] = useState(false);
  const [hasilSelesai, setHasilSelesai] = useState<{
    namaWarga: string;
    ringkasanMuatan: string;
    totalBayar: number;
  } | null>(null);

  const pekerjaAktif = PEKERJA.find((p) => p.id === pekerjaId) ?? PEKERJA[0];

  const antreanKloterAktif = useMemo(
    () => urutkanAntreanPintar(daftarPesanan, pekerjaId, "aktif"),
    [daftarPesanan, pekerjaId]
  );
  const antreanKloterBerikutnya = useMemo(
    () => urutkanAntreanPintar(daftarPesanan, pekerjaId, "berikutnya"),
    [daftarPesanan, pekerjaId]
  );

  const tugasSelesaiHariIni = useMemo(
    () =>
      daftarPesanan.filter(
        (item) => item.pekerjaId === pekerjaId && item.status === "selesai"
      ),
    [daftarPesanan, pekerjaId]
  );

  const kasKeluarHariIni = useMemo(
    () =>
      tugasSelesaiHariIni.reduce((sum, item) => sum + (item.totalBayar ?? 0), 0),
    [tugasSelesaiHariIni]
  );
  const sisaModalTunai = pekerjaAktif.modalTunai - kasKeluarHariIni;

  const muatanKgHariIni = useMemo(
    () =>
      Math.round(
        tugasSelesaiHariIni.reduce(
          (sum, item) => sum + (item.totalBeratKg ?? item.totalBerat ?? 0),
          0
        ) * 100
      ) / 100,
    [tugasSelesaiHariIni]
  );
  const persenMuatan = Math.min(
    100,
    Math.round((muatanKgHariIni / pekerjaAktif.kapasitasKg) * 100)
  );

  const tugasSedangAktif =
    daftarPesanan.find((item) => item.id === tugasAktifId) ?? null;

  function mulaiBerangkatKeLokasi(pesanan: Pesanan) {
    onMulaiJalan(pesanan.id);
    const awal: Partial<Record<MaterialId, number>> = {};
    for (const matId of pesanan.materialIds) {
      awal[matId] = pesanan.beratRiil?.[matId] ?? 0;
    }
    setMaterialTimbangIds(pesanan.materialIds);
    setTimbangMap(awal);
    setGalatTimbang(null);
    setInfoPanggilan(false);
    setBukaFormKendala(false);
    setHasilSelesai(null);
    setModeKunjungan("perjalanan");
    setTugasAktifId(pesanan.id);
  }

  function ubahBerat(matId: MaterialId, nilaiBaru: number) {
    const aman = Math.max(
      0,
      Math.round((Number.isFinite(nilaiBaru) ? nilaiBaru : 0) * 100) / 100
    );
    setTimbangMap((prev) => ({ ...prev, [matId]: aman }));
    setGalatTimbang(null);
  }

  function tambahJenisMaterialDiLokasi(matId: MaterialId) {
    if (materialTimbangIds.includes(matId)) return;
    setMaterialTimbangIds((prev) => [...prev, matId]);
    setTimbangMap((prev) => ({ ...prev, [matId]: 0 }));
  }

  const materialBelumDitambahkan = useMemo(
    () => daftarMaterial.filter((m) => !materialTimbangIds.includes(m.id)),
    [daftarMaterial, materialTimbangIds]
  );

  const ringkasanTimbang = useMemo(() => {
    if (!tugasSedangAktif || materialTimbangIds.length === 0) return null;
    const items = materialTimbangIds.map((materialId) => ({
      materialId,
      jumlah: timbangMap[materialId] ?? 0,
    }));
    try {
      return { ok: true as const, data: hitungTotalTimbang(items, daftarMaterial) };
    } catch (err) {
      return {
        ok: false as const,
        pesan: err instanceof Error ? err.message : "Input berat tidak valid.",
      };
    }
  }, [tugasSedangAktif, materialTimbangIds, timbangMap, daftarMaterial]);

  function selesaikanTunai() {
    if (!tugasSedangAktif || !ringkasanTimbang) return;
    if (!ringkasanTimbang.ok) {
      setGalatTimbang(ringkasanTimbang.pesan);
      return;
    }
    const { totalBerat, totalBeratKg, totalVolumeLiter, totalBayar } =
      ringkasanTimbang.data;

    const beratRiilBersih: Partial<Record<MaterialId, number>> = {};
    const materialTerpakai: MaterialId[] = [];
    for (const matId of materialTimbangIds) {
      const val = timbangMap[matId] ?? 0;
      if (val > 0) {
        beratRiilBersih[matId] = val;
        materialTerpakai.push(matId);
      }
    }

    onSelesaiBayar(tugasSedangAktif.id, {
      beratRiil: beratRiilBersih,
      materialIds:
        materialTerpakai.length > 0 ? materialTerpakai : tugasSedangAktif.materialIds,
      totalBerat,
      totalBeratKg,
      totalVolumeLiter,
      totalBayar,
    });
    setHasilSelesai({
      namaWarga: tugasSedangAktif.namaWarga,
      ringkasanMuatan: formatRingkasanMuatan(
        totalBeratKg,
        totalVolumeLiter,
        totalBerat
      ),
      totalBayar,
    });
    setTugasAktifId(null);
  }

  function kirimLaporanKendala() {
    if (!tugasSedangAktif) return;
    onLaporkanKendala(tugasSedangAktif.id, pilihanKendala);
    setBukaFormKendala(false);
    setTugasAktifId(null);
  }

  // Layar Ringkasan Selesai & Lanjut ke Titik Terdekat Berikutnya
  if (hasilSelesai) {
    const tugasBerikutnya = antreanKloterAktif[0] ?? null;

    return (
      <div className="flex flex-1 flex-col gap-4 px-4 pb-8">
        <div>
          <p className="text-xs font-medium text-forest">Transaksi Tercatat</p>
          <h2 className="text-lg font-bold">Bukti Bayar Tunai di Tempat</h2>
        </div>

        <div className="rounded-2xl bg-forest p-5 text-center text-white shadow-sm">
          <div className="mx-auto grid size-12 place-items-center rounded-full bg-white text-xl font-bold text-forest">
            ✓
          </div>
          <h3 className="mt-3 text-lg font-extrabold">
            {rupiah(hasilSelesai.totalBayar)} Dibayar Tunai
          </h3>
          <p className="mt-1 text-xs text-emerald-100">
            Rongsok dari rumah {hasilSelesai.namaWarga} sudah masuk ke muatan{" "}
            {pekerjaAktif.armada}.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-white p-3 text-center shadow-sm ring-1 ring-ink/5">
          <div>
            <p className="text-[11px] text-ink/55">Muatan Masuk</p>
            <p className="mt-0.5 text-xs font-extrabold">
              {hasilSelesai.ringkasanMuatan}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-ink/55">Sisa Modal</p>
            <p className="mt-0.5 text-xs font-extrabold text-forest">
              {rupiah(sisaModalTunai)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-ink/55">Isi Armada</p>
            <p className="mt-0.5 text-xs font-extrabold text-ink">
              {muatanKgHariIni}/{pekerjaAktif.kapasitasKg} kg
            </p>
          </div>
        </div>

        {tugasBerikutnya ? (
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
            <p className="text-xs font-bold text-forest uppercase">
              Titik Searah Berikutnya ({tugasBerikutnya.jarakKm} km dari lapak)
            </p>
            <h4 className="mt-1 text-base font-bold">{tugasBerikutnya.namaWarga}</h4>
            <p className="text-xs text-ink/70">{tugasBerikutnya.alamat}</p>
            <p className="mt-0.5 text-xs text-ink/60">
              Patokan: <strong>{tugasBerikutnya.patokan}</strong>
            </p>
            <button
              type="button"
              onClick={() => mulaiBerangkatKeLokasi(tugasBerikutnya)}
              className="mt-4 w-full rounded-xl bg-forest py-3 text-sm font-bold text-white transition hover:bg-forest-dark"
            >
              Lanjut Jalan ke Rumah {tugasBerikutnya.namaWarga}
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-mint-soft p-5 text-center ring-1 ring-forest/20">
            <h4 className="text-base font-bold text-forest-dark">
              Seluruh Rute Selesai Disapu!
            </h4>
            <p className="mt-1 text-xs text-ink/75">
              Total tunai keluar: <strong>{rupiah(kasKeluarHariIni)}</strong> ·
              Total angkut: <strong>{muatanKgHariIni} kg</strong> dari{" "}
              {tugasSelesaiHariIni.length} rumah.
            </p>
            <button
              type="button"
              onClick={() => setHasilSelesai(null)}
              className="mt-4 w-full rounded-xl bg-forest py-3 text-sm font-bold text-white"
            >
              Kembali ke Pangkalan Lapak Berkah Jaya
            </button>
          </div>
        )}
      </div>
    );
  }

  // Layar Kunjungan Aktif: Tahap 1 (Panduan Patokan Perjalanan) & Tahap 2 (Timbang Riil)
  if (tugasSedangAktif) {
    const zona = cariZonaPatokan(tugasSedangAktif.zonaId);

    return (
      <div className="flex flex-1 flex-col gap-4 px-4 pb-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-forest">
              {modeKunjungan === "perjalanan"
                ? "Tahap 1 · Menuju Lokasi Tanpa GPS"
                : "Tahap 2 · Timbang & Bayar di Tempat"}
            </p>
            <h2 className="text-lg font-bold">
              {modeKunjungan === "perjalanan"
                ? "Panduan Patokan Rumah"
                : "Kalkulator Timbang Riil"}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              if (modeKunjungan === "timbang") {
                setModeKunjungan("perjalanan");
              } else {
                onBatalkanJalan(tugasSedangAktif.id);
                setTugasAktifId(null);
              }
            }}
            className="rounded-full border border-ink/15 bg-white px-3 py-1 text-xs font-medium"
          >
            {modeKunjungan === "timbang" ? "Lihat Patokan" : "Tunda Jalan"}
          </button>
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-mint-soft px-2.5 py-0.5 text-xs font-bold text-forest">
              {tugasSedangAktif.nomorAntrean} · {tugasSedangAktif.jarakKm} km
            </span>
            <button
              type="button"
              onClick={() => setInfoPanggilan((v) => !v)}
              className="rounded-full border border-forest/25 bg-mint-soft px-3 py-1 text-xs font-bold text-forest"
            >
              Hubungi Warga
            </button>
          </div>

          <h3 className="mt-2 text-base font-bold">{tugasSedangAktif.namaWarga}</h3>
          <p className="text-xs font-semibold text-forest">{zona.nama}</p>
          <p className="mt-0.5 text-xs text-ink/75">{tugasSedangAktif.alamat}</p>

          <div className="mt-2.5 rounded-xl bg-amber-soft p-3 text-xs text-amber-950 ring-1 ring-amber-200">
            <p className="text-[10px] font-bold tracking-wide uppercase">
              Patokan Fisik Lokasi (Hemat Baterai Tanpa GPS)
            </p>
            <p className="mt-0.5 text-sm font-extrabold">
              {tugasSedangAktif.patokan}
            </p>
            {tugasSedangAktif.waktuJemput && (
              <p className="mt-1 text-[11px] text-amber-900">
                Jadwal warga di rumah: {tugasSedangAktif.waktuJemput}
              </p>
            )}
          </div>

          {infoPanggilan && (
            <div className="mt-2.5 flex items-center justify-between rounded-xl bg-mint-soft px-3 py-2 text-xs text-forest-dark">
              <span>
                No. HP/WA:{" "}
                <strong>
                  {tugasSedangAktif.teleponWarga ?? "0812-8899-1021"}
                </strong>
              </span>
              {tugasSedangAktif.teleponWarga && (
                <a
                  href={`tel:${tugasSedangAktif.teleponWarga}`}
                  className="rounded-lg bg-forest px-2.5 py-1 text-[11px] font-bold text-white"
                >
                  Panggil
                </a>
              )}
            </div>
          )}
        </div>

        {modeKunjungan === "perjalanan" ? (
          <>
            {tugasSedangAktif.fotoDataUrl && (
              <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
                <p className="text-xs font-bold text-ink/70">
                  Foto Rongsok Warga (Siapkan Karung/Timbangan)
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tugasSedangAktif.fotoDataUrl}
                  alt={`Foto rongsok ${tugasSedangAktif.namaWarga}`}
                  className="mt-2 h-40 w-full rounded-xl object-cover ring-1 ring-ink/10"
                />
                <p className="mt-2 text-xs text-forest font-semibold">
                  Material dilaporkan:{" "}
                  {tugasSedangAktif.materialIds
                    .map(
                      (id) => daftarMaterial.find((m) => m.id === id)?.nama ?? id
                    )
                    .join(", ")}
                </p>
              </div>
            )}

            {bukaFormKendala ? (
              <div className="rounded-2xl bg-red-50 p-4 text-xs ring-1 ring-red-200">
                <p className="font-bold text-red-800">
                  Laporkan Kendala Kunjungan di Lokasi
                </p>
                <div className="mt-2 flex flex-col gap-1.5">
                  {PILIHAN_KENDALA.map((k) => (
                    <label
                      key={k}
                      className="flex items-start gap-2 rounded-xl bg-white p-2.5 text-ink ring-1 ring-red-200"
                    >
                      <input
                        type="radio"
                        name="kendala-kurir"
                        checked={pilihanKendala === k}
                        onChange={() => setPilihanKendala(k)}
                        className="mt-0.5 accent-red-600"
                      />
                      <span>{k}</span>
                    </label>
                  ))}
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBukaFormKendala(false)}
                    className="rounded-xl bg-white py-2 font-bold text-ink/70 ring-1 ring-ink/15"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={kirimLaporanKendala}
                    className="rounded-xl bg-red-600 py-2 font-bold text-white"
                  >
                    Simpan &amp; Lanjut Rute
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setModeKunjungan("timbang")}
                  className="w-full rounded-xl bg-forest py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-forest-dark"
                >
                  Sudah Tiba di Rumah · Mulai Timbang
                </button>
                <button
                  type="button"
                  onClick={() => setBukaFormKendala(true)}
                  className="w-full rounded-xl bg-white py-2.5 text-xs font-bold text-red-700 ring-1 ring-red-200 transition hover:bg-red-50"
                >
                  Warga Tidak di Rumah / Kendala Lokasi
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
              <h3 className="text-sm font-bold">Input Berat / Volume Timbangan Riil</h3>
              <p className="mt-0.5 text-xs text-ink/60">
                Mendukung angka desimal (misal 0.5 atau 1.5) &amp; tambah material
                susulan di tempat.
              </p>

              <div className="mt-3 flex flex-col gap-3">
                {materialTimbangIds.map((matId) => {
                  const mat = daftarMaterial.find((m) => m.id === matId);
                  if (!mat) return null;
                  const jumlah = timbangMap[matId] ?? 0;
                  const subtotal = Math.round(jumlah * mat.harga);
                  return (
                    <div
                      key={matId}
                      className="rounded-xl bg-mint p-3 ring-1 ring-ink/5"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-bold">{mat.nama}</p>
                          <p className="text-xs text-ink/60">
                            {rupiah(mat.harga)}/{mat.satuan}
                          </p>
                        </div>
                        <p className="text-xs font-extrabold text-forest">
                          {rupiah(subtotal)}
                        </p>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => ubahBerat(matId, jumlah - 1)}
                            className="rounded-lg bg-white px-2 py-1.5 text-xs font-bold ring-1 ring-ink/15"
                          >
                            -1
                          </button>
                          <button
                            type="button"
                            onClick={() => ubahBerat(matId, jumlah - 0.5)}
                            className="rounded-lg bg-white px-2 py-1.5 text-xs font-bold ring-1 ring-ink/15"
                          >
                            -0.5
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={0}
                            step={0.1}
                            value={jumlah}
                            onChange={(e) =>
                              ubahBerat(matId, Number(e.target.value))
                            }
                            aria-label={`Berat ${mat.nama}`}
                            className="w-16 rounded-lg bg-white py-1.5 text-center text-sm font-extrabold ring-1 ring-ink/20"
                          />
                          <span className="text-xs font-semibold text-ink/65">
                            {mat.satuan}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => ubahBerat(matId, jumlah + 0.5)}
                            className="rounded-lg bg-mint-soft px-2 py-1.5 text-xs font-bold text-forest ring-1 ring-forest/25"
                          >
                            +0.5
                          </button>
                          <button
                            type="button"
                            onClick={() => ubahBerat(matId, jumlah + 1)}
                            className="rounded-lg bg-forest px-2 py-1.5 text-xs font-bold text-white"
                          >
                            +1
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {materialBelumDitambahkan.length > 0 && (
                <div className="mt-3 border-t border-ink/10 pt-3">
                  <p className="text-[11px] font-bold text-ink/60">
                    + Warga titip jual material tambahan di lokasi?
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {materialBelumDitambahkan.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => tambahJenisMaterialDiLokasi(m.id)}
                        className="rounded-full border border-forest/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-forest transition hover:bg-mint-soft"
                      >
                        + {m.nama}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 rounded-xl bg-mint-soft p-4 ring-1 ring-forest/20">
                <div className="flex items-center justify-between text-xs text-ink/75">
                  <span>Total Muatan</span>
                  <strong>
                    {ringkasanTimbang?.ok
                      ? formatRingkasanMuatan(
                          ringkasanTimbang.data.totalBeratKg,
                          ringkasanTimbang.data.totalVolumeLiter,
                          ringkasanTimbang.data.totalBerat
                        )
                      : "0 kg"}
                  </strong>
                </div>
                <p className="mt-2 text-[11px] font-bold text-forest uppercase">
                  Total Tunai Dibayarkan ke Warga
                </p>
                <p className="mt-0.5 text-2xl font-extrabold text-forest-dark">
                  {ringkasanTimbang?.ok
                    ? rupiah(ringkasanTimbang.data.totalBayar)
                    : "Rp 0"}
                </p>
                {ringkasanTimbang?.ok &&
                  ringkasanTimbang.data.totalBayar > sisaModalTunai && (
                    <p className="mt-2 rounded-lg bg-amber-soft px-2.5 py-1.5 text-[11px] font-semibold text-amber-950">
                      Perhatian: Nominal melebihi sisa modal tunai pegangan (
                      {rupiah(sisaModalTunai)}). Hubungi koordinator lapak bila perlu
                      tambahan kas.
                    </p>
                  )}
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
              Konfirmasi Sudah Dibayar Tunai
            </button>
          </>
        )}
      </div>
    );
  }

  // Layar Utama Kurir: Rute Smart Queue Terjauh -> Terdekat + Modal & Kapasitas Bak
  return (
    <div className="flex flex-1 flex-col gap-4 px-4 pb-8">
      <div className="rounded-2xl bg-forest p-4 text-white shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs text-emerald-100">{pekerjaAktif.armada}</p>
            <h1 className="text-lg font-bold">Halo, {pekerjaAktif.nama}</h1>
          </div>
          <select
            aria-label="Pilih akun kurir bertugas"
            value={pekerjaId}
            onChange={(e) => setPekerjaId(e.target.value as PekerjaId)}
            className="rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-semibold text-white outline-none"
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
            <p className="text-emerald-100">Sisa Modal Tunai</p>
            <p className="mt-0.5 text-sm font-extrabold">
              {rupiah(sisaModalTunai)}
            </p>
          </div>
          <div className="rounded-xl bg-white/15 p-2.5">
            <p className="text-emerald-100">Muatan Bak Saat Ini</p>
            <p className="mt-0.5 text-sm font-extrabold">
              {muatanKgHariIni} / {pekerjaAktif.kapasitasKg} kg
            </p>
          </div>
        </div>

        <div className="mt-2.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-emerald-200 transition-all"
              style={{ width: `${persenMuatan}%` }}
            />
          </div>
          <p className="mt-1 text-[10px] text-emerald-100">
            Kapasitas armada terpakai {persenMuatan}% · Selesai{" "}
            {tugasSelesaiHariIni.length} rumah hari ini
          </p>
        </div>
      </div>

      {antreanKloterAktif.length > 0 && (
        <div className="rounded-2xl bg-white p-3.5 text-xs shadow-sm ring-1 ring-ink/5">
          <p className="text-[11px] font-bold tracking-wide text-forest uppercase">
            Alur Sapuan Rute Teks (Tanpa GPS Live)
          </p>
          <p className="mt-1 leading-relaxed text-ink/75">
            Lapak →{" "}
            {antreanKloterAktif.map((item, i) => (
              <span key={item.id}>
                <strong>
                  #{i + 1} {item.namaWarga.split(" ").slice(0, 2).join(" ")} (
                  {item.jarakKm} km)
                </strong>{" "}
                →{" "}
              </span>
            ))}
            Kembali ke Lapak
          </p>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">
            Antrean Smart Queue ({antreanKloterAktif.length})
          </h2>
          <span className="text-[11px] font-medium text-forest">
            Terjauh → Terdekat
          </span>
        </div>

        {antreanKloterAktif.length === 0 ? (
          <div className="mt-2 rounded-2xl bg-white p-5 text-center text-xs text-ink/65 shadow-sm ring-1 ring-ink/5">
            Belum ada antrean jemputan aktif untuk {pekerjaAktif.nama}. Tugas baru
            yang divalidasi Koordinator Lapak akan otomatis masuk ke sini.
          </div>
        ) : (
          <div className="mt-2 flex flex-col gap-3">
            {antreanKloterAktif.map((item, idx) => {
              const pertama = idx === 0;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl bg-white p-4 shadow-sm ${
                    pertama ? "ring-2 ring-forest" : "ring-1 ring-ink/5 opacity-90"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-forest">
                      {item.status === "dijemput"
                        ? "Sedang Menuju Lokasi"
                        : pertama
                          ? "Prioritas 1 · Titik Terjauh"
                          : `Urutan ke-${idx + 1} (Searah Pulang)`}
                    </span>
                    <span className="rounded-full bg-mint px-2.5 py-0.5 font-semibold text-ink/70">
                      {item.jarakKm} km dari lapak
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold">{item.namaWarga}</h3>
                  <p className="text-xs text-ink/70">{item.alamat}</p>
                  <p className="mt-0.5 text-xs text-ink/60">
                    Patokan: <strong>{item.patokan}</strong>
                  </p>
                  <p className="mt-2 text-xs font-medium text-forest">
                    Material:{" "}
                    {item.materialIds
                      .map(
                        (m) => daftarMaterial.find((x) => x.id === m)?.nama ?? m
                      )
                      .join(" + ")}
                  </p>

                  {pertama ? (
                    <button
                      type="button"
                      onClick={() => mulaiBerangkatKeLokasi(item)}
                      className="mt-3 w-full rounded-xl bg-forest py-2.5 text-xs font-bold text-white transition hover:bg-forest-dark"
                    >
                      {item.status === "dijemput"
                        ? "Buka Panduan Lokasi & Timbang"
                        : "Mulai Jalan ke Titik Terjauh Ini"}
                    </button>
                  ) : (
                    <p className="mt-3 rounded-xl bg-mint py-2 text-center text-[11px] font-semibold text-ink/55">
                      Menunggu penyelesaian Prioritas 1 agar urutan rute terjaga
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {antreanKloterBerikutnya.length > 0 && (
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
          <p className="text-xs font-bold text-amber-900">
            Menunggu Kloter Berikutnya ({antreanKloterBerikutnya.length} rumah)
          </p>
          <p className="mt-0.5 text-[11px] text-ink/60">
            Pesanan masuk saat Anda sedang di jalan — otomatis aktif setelah sapuan
            rute saat ini tuntas agar tidak perlu putar balik.
          </p>
          <div className="mt-2 flex flex-col gap-1.5">
            {antreanKloterBerikutnya.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl bg-amber-soft/60 px-3 py-2 text-xs"
              >
                <span className="font-semibold text-ink">{item.namaWarga}</span>
                <span className="text-ink/65">{item.jarakKm} km</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setInfoKoordinator((v) => !v)}
        className="rounded-2xl bg-amber-soft p-3.5 text-left text-xs text-amber-950 ring-1 ring-amber-200"
      >
        <p className="font-bold">
          Bak Penuh atau Modal Tunai Kurang? Hubungi Koordinator Lapak
        </p>
        {infoKoordinator && (
          <p className="mt-1 text-amber-900">
            Koordinator Rongsok Berkah Jaya siaga di 0811-2233-4455 untuk
            penjemputan bantuan atau tambahan kas lapangan.
          </p>
        )}
      </button>
    </div>
  );
}
