"use client";

import { useMemo, useState } from "react";
import {
  ALASAN_TOLAK_STANDAR,
  PEKERJA,
  SKALA_VOLUME,
  ZONA_PATOKAN,
  type Material,
  type MaterialId,
  type PekerjaId,
  type Pesanan,
  type ZonaId,
  cariZonaPatokan,
  formatRingkasanMuatan,
  kurirSedangJalan,
  rupiah,
  urutkanAntreanPintar,
} from "@/lib/cyclo";

type TabAdmin = "validasi" | "rute" | "gudang";

type Props = {
  daftarPesanan: Pesanan[];
  daftarMaterial: Material[];
  onTolak: (id: string, alasan: string) => void;
  onTugaskan: (
    id: string,
    pekerjaId: PekerjaId,
    opsi?: { zonaId?: ZonaId; jarakKm?: number }
  ) => void;
  onUbahHarga: (materialId: MaterialId, hargaBaru: number) => void;
};

export function PemilikFlow({
  daftarPesanan,
  daftarMaterial,
  onTolak,
  onTugaskan,
  onUbahHarga,
}: Props) {
  const [tab, setTab] = useState<TabAdmin>("validasi");
  const [pesananDipilihId, setPesananDipilihId] = useState<string | null>(null);
  const [pekerjaDipilih, setPekerjaDipilih] = useState<PekerjaId>("mas-asep");
  const [zonaVerifikasi, setZonaVerifikasi] = useState<ZonaId>("zona-melati");
  const [jarakVerifikasi, setJarakVerifikasi] = useState<number>(2.8);

  const [idMauDitolak, setIdMauDitolak] = useState<string | null>(null);
  const [alasanTolak, setAlasanTolak] = useState<string>(ALASAN_TOLAK_STANDAR[0]);
  const [alasanKustom, setAlasanKustom] = useState<string>("");

  const permintaanBaru = useMemo(
    () => daftarPesanan.filter((p) => p.status === "baru"),
    [daftarPesanan]
  );
  const sedangDalamRute = useMemo(
    () =>
      daftarPesanan.filter(
        (p) => p.status === "ditugaskan" || p.status === "dijemput"
      ),
    [daftarPesanan]
  );
  const selesaiHariIni = useMemo(
    () => daftarPesanan.filter((p) => p.status === "selesai"),
    [daftarPesanan]
  );
  const ditolakAtauKendala = useMemo(
    () =>
      daftarPesanan.filter(
        (p) => p.status === "ditolak" || p.status === "kendala"
      ),
    [daftarPesanan]
  );

  const pesananDetail =
    daftarPesanan.find((p) => p.id === pesananDipilihId) ?? null;

  const rekapGudang = useMemo(() => {
    const stokPerMaterial: Partial<Record<MaterialId, number>> = {};
    let totalKasKeluar = 0;
    let totalKg = 0;
    let totalLiter = 0;

    for (const pesanan of selesaiHariIni) {
      totalKasKeluar += pesanan.totalBayar ?? 0;
      totalKg = Math.round((totalKg + (pesanan.totalBeratKg ?? pesanan.totalBerat ?? 0)) * 100) / 100;
      totalLiter = Math.round((totalLiter + (pesanan.totalVolumeLiter ?? 0)) * 100) / 100;
      if (pesanan.beratRiil) {
        for (const [matId, jumlah] of Object.entries(pesanan.beratRiil)) {
          if (jumlah && jumlah > 0) {
            const key = matId as MaterialId;
            stokPerMaterial[key] =
              Math.round(((stokPerMaterial[key] ?? 0) + jumlah) * 100) / 100;
          }
        }
      }
    }

    return { stokPerMaterial, totalKasKeluar, totalKg, totalLiter };
  }, [selesaiHariIni]);

  function namaMaterial(ids: Pesanan["materialIds"]) {
    return ids
      .map((id) => daftarMaterial.find((m) => m.id === id)?.nama ?? id)
      .join(", ");
  }

  function bukaDetailPenugasan(pesanan: Pesanan) {
    setPesananDipilihId(pesanan.id);
    const zona = pesanan.zonaId ?? "zona-melati";
    setZonaVerifikasi(zona);
    setJarakVerifikasi(pesanan.jarakKm);
    if (pesanan.skalaVolume === "besar") {
      setPekerjaDipilih("mas-boni");
    } else {
      setPekerjaDipilih("mas-asep");
    }
  }

  function konfirmasiTolak() {
    if (!idMauDitolak) return;
    const finalAlasan =
      alasanTolak === "LAINNYA" ? alasanKustom : alasanTolak;
    onTolak(idMauDitolak, finalAlasan);
    setIdMauDitolak(null);
    setAlasanKustom("");
    if (pesananDipilihId === idMauDitolak) {
      setPesananDipilihId(null);
    }
  }

  // Modal Tolak Permintaan dengan Alasan
  const modalTolak = idMauDitolak && (
    <div className="rounded-2xl bg-red-50 p-4 shadow-sm ring-2 ring-red-300">
      <h3 className="text-sm font-extrabold text-red-800">
        Pilih Alasan Penolakan Permintaan
      </h3>
      <p className="mt-0.5 text-xs text-red-700">
        Alasan ini akan dikirim ke layar Warga agar dapat diperbaiki.
      </p>
      <div className="mt-2.5 flex flex-col gap-1.5">
        {ALASAN_TOLAK_STANDAR.map((alasan) => (
          <label
            key={alasan}
            className="flex items-start gap-2 rounded-xl bg-white p-2.5 text-xs text-ink ring-1 ring-red-200"
          >
            <input
              type="radio"
              name="alasan-tolak"
              checked={alasanTolak === alasan}
              onChange={() => setAlasanTolak(alasan)}
              className="mt-0.5 accent-red-600"
            />
            <span>{alasan}</span>
          </label>
        ))}
        <label className="flex items-start gap-2 rounded-xl bg-white p-2.5 text-xs text-ink ring-1 ring-red-200">
          <input
            type="radio"
            name="alasan-tolak"
            checked={alasanTolak === "LAINNYA"}
            onChange={() => setAlasanTolak("LAINNYA")}
            className="mt-0.5 accent-red-600"
          />
          <span>Tulis alasan khusus...</span>
        </label>
        {alasanTolak === "LAINNYA" && (
          <input
            type="text"
            value={alasanKustom}
            onChange={(e) => setAlasanKustom(e.target.value)}
            placeholder="Ketik alasan penolakan untuk warga"
            className="rounded-xl border border-red-300 bg-white px-3 py-2 text-xs focus:outline-none"
          />
        )}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setIdMauDitolak(null)}
          className="rounded-xl bg-white py-2 text-xs font-bold text-ink/70 ring-1 ring-ink/15"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={konfirmasiTolak}
          className="rounded-xl bg-red-600 py-2 text-xs font-bold text-white hover:bg-red-700"
        >
          Kirim Penolakan
        </button>
      </div>
    </div>
  );

  // Layar Detail Validasi, Verifikasi Jarak Tanpa GPS & Pilih Armada Kurir
  if (pesananDetail) {
    const pekerjaAktif = PEKERJA.find((p) => p.id === pekerjaDipilih);
    const skalaInfo = SKALA_VOLUME.find((s) => s.id === pesananDetail.skalaVolume);

    return (
      <div className="flex flex-1 flex-col gap-4 px-4 pb-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-forest">
              Validasi Foto &amp; Penugasan Armada
            </p>
            <h2 className="text-lg font-bold">Detail Permintaan Warga</h2>
          </div>
          <button
            type="button"
            onClick={() => setPesananDipilihId(null)}
            className="rounded-full border border-ink/15 bg-white px-3 py-1 text-xs font-medium"
          >
            Kembali
          </button>
        </div>

        {modalTolak}

        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-mint-soft px-2.5 py-1 text-xs font-bold text-forest">
              {pesananDetail.nomorAntrean}
            </span>
            {skalaInfo && (
              <span className="rounded-full bg-amber-soft px-2.5 py-0.5 text-[11px] font-bold text-amber-950">
                {skalaInfo.label}
              </span>
            )}
          </div>

          {pesananDetail.fotoDataUrl && (
            <div className="mt-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={pesananDetail.fotoDataUrl}
                alt={`Foto rongsok ${pesananDetail.namaWarga}`}
                className="h-44 w-full rounded-xl object-cover ring-1 ring-ink/10"
              />
              <p className="mt-1 text-[11px] text-ink/55">
                File bukti: {pesananDetail.namaFoto ?? "Foto unggahan warga"}
              </p>
            </div>
          )}

          <h3 className="mt-2.5 text-base font-bold">{pesananDetail.namaWarga}</h3>
          {pesananDetail.teleponWarga && (
            <p className="text-xs font-medium text-forest">
              Kontak WA/HP: {pesananDetail.teleponWarga}
            </p>
          )}
          <p className="mt-1 text-xs text-ink/75">{pesananDetail.alamat}</p>
          <p className="mt-0.5 text-xs text-ink/65">
            Patokan: <strong>{pesananDetail.patokan}</strong>
          </p>
          {pesananDetail.waktuJemput && (
            <p className="mt-0.5 text-[11px] text-ink/60">
              Ketersediaan warga: {pesananDetail.waktuJemput}
            </p>
          )}

          <div className="mt-3 rounded-xl bg-mint p-3 text-xs">
            <p className="font-semibold text-ink/80">
              Material: {namaMaterial(pesananDetail.materialIds)}
            </p>
            <p className="mt-1 font-bold text-forest">
              Estimasi Warga: {rupiah(pesananDetail.estimasiMin)} –{" "}
              {rupiah(pesananDetail.estimasiMax)}
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
          <h3 className="text-sm font-bold">
            Verifikasi Zona &amp; Jarak Patokan (Tanpa GPS)
          </h3>
          <p className="mt-0.5 text-xs text-ink/60">
            Sesuaikan jarak referensi dari lapak berdasarkan patokan jalan agar
            urutan Smart Queue kurir akurat.
          </p>

          <div className="mt-3 grid grid-cols-3 gap-2">
            <label className="col-span-2 text-xs font-medium text-ink/75">
              Zona Wilayah
              <select
                value={zonaVerifikasi}
                onChange={(e) => {
                  const z = e.target.value as ZonaId;
                  setZonaVerifikasi(z);
                  setJarakVerifikasi(cariZonaPatokan(z).jarakReferensiKm);
                }}
                className="mt-1 w-full rounded-xl border border-ink/20 bg-white px-2.5 py-2 text-xs focus:border-forest focus:outline-none"
              >
                {ZONA_PATOKAN.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.nama} (~{z.jarakReferensiKm} km)
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-medium text-ink/75">
              Jarak (km)
              <input
                type="number"
                min={0.2}
                max={25}
                step={0.1}
                value={jarakVerifikasi}
                onChange={(e) => setJarakVerifikasi(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-ink/20 px-2.5 py-2 text-xs font-bold focus:border-forest focus:outline-none"
              />
            </label>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
          <h3 className="text-sm font-bold">Pilih Kurir &amp; Armada Penjemput</h3>
          <p className="mt-0.5 text-xs text-ink/60">
            Cek beban antrean, sisa modal tunai, dan kapasitas bak masing-masing
            kurir.
          </p>

          <div className="mt-3 flex flex-col gap-2.5">
            {PEKERJA.map((pekerja) => {
              const aktif = pekerja.id === pekerjaDipilih;
              const ruteKurir = urutkanAntreanPintar(daftarPesanan, pekerja.id);
              const sedangJalan = kurirSedangJalan(daftarPesanan, pekerja.id);
              const selesaiKurir = selesaiHariIni.filter(
                (p) => p.pekerjaId === pekerja.id
              );
              const kasTerpakai = selesaiKurir.reduce(
                (s, p) => s + (p.totalBayar ?? 0),
                0
              );
              const muatanTerpakai = selesaiKurir.reduce(
                (s, p) => s + (p.totalBeratKg ?? p.totalBerat ?? 0),
                0
              );

              return (
                <button
                  key={pekerja.id}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => setPekerjaDipilih(pekerja.id)}
                  className={`flex flex-col gap-1.5 rounded-xl p-3.5 text-left ring-1 transition ${
                    aktif
                      ? "bg-mint-soft ring-2 ring-forest"
                      : "bg-white ring-ink/10 hover:ring-ink/25"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold">{pekerja.nama}</p>
                      <p className="text-xs text-ink/65">{pekerja.armada}</p>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-forest ring-1 ring-forest/20">
                      {ruteKurir.length} antrean aktif
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px] text-ink/70">
                    <span>
                      Muatan: <strong>{muatanTerpakai}</strong>/{pekerja.kapasitasKg}{" "}
                      kg
                    </span>
                    <span>·</span>
                    <span>
                      Sisa Modal:{" "}
                      <strong>{rupiah(pekerja.modalTunai - kasTerpakai)}</strong>
                    </span>
                  </div>
                  {sedangJalan && (
                    <p className="rounded-lg bg-amber-soft px-2.5 py-1 text-[11px] font-medium text-amber-950">
                      Kurir sedang di jalan — pesanan ini otomatis masuk{" "}
                      <strong>Kloter Berikutnya</strong> agar kurir tidak putar
                      balik.
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setIdMauDitolak(pesananDetail.id)}
            className="rounded-xl bg-red-50 py-3.5 text-xs font-bold text-red-700 ring-1 ring-red-200 transition hover:bg-red-100"
          >
            Tolak
          </button>
          <button
            type="button"
            onClick={() => {
              onTugaskan(pesananDetail.id, pekerjaDipilih, {
                zonaId: zonaVerifikasi,
                jarakKm: jarakVerifikasi,
              });
              setPesananDipilihId(null);
            }}
            className="col-span-2 rounded-xl bg-forest py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-forest-dark"
          >
            Tugaskan ke {pekerjaAktif?.nama ?? "Kurir"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 pb-8">
      <div className="rounded-2xl bg-forest p-4 text-white shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-emerald-100">
              Rongsok Berkah Jaya · Koordinator Lapak
            </p>
            <h1 className="text-lg font-bold">Dashboard Admin Rongsokan</h1>
          </div>
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
            {permintaanBaru.length} baru
          </span>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl bg-forest-dark/45 p-1 text-xs">
          <button
            type="button"
            onClick={() => setTab("validasi")}
            className={`rounded-lg py-2 font-bold transition ${
              tab === "validasi"
                ? "bg-white text-forest"
                : "text-emerald-100 hover:bg-white/10"
            }`}
          >
            Validasi ({permintaanBaru.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("rute")}
            className={`rounded-lg py-2 font-bold transition ${
              tab === "rute"
                ? "bg-white text-forest"
                : "text-emerald-100 hover:bg-white/10"
            }`}
          >
            Rute ({sedangDalamRute.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("gudang")}
            className={`rounded-lg py-2 font-bold transition ${
              tab === "gudang"
                ? "bg-white text-forest"
                : "text-emerald-100 hover:bg-white/10"
            }`}
          >
            Gudang &amp; Harga
          </button>
        </div>
      </div>

      {modalTolak}

      {tab === "validasi" && (
        <>
          {permintaanBaru.length === 0 ? (
            <div className="rounded-2xl bg-white p-6 text-center text-sm text-ink/65 shadow-sm ring-1 ring-ink/5">
              Semua pengajuan warga sudah selesai divalidasi. Pengajuan baru dari
              Portal Warga akan langsung muncul di sini secara otomatis.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {permintaanBaru.map((item) => {
                const skalaInfo = SKALA_VOLUME.find(
                  (s) => s.id === item.skalaVolume
                );
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-forest">
                        {item.nomorAntrean} · ~{item.jarakKm} km
                      </span>
                      <span className="rounded-full bg-amber-soft px-2.5 py-0.5 font-semibold text-amber-900">
                        Perlu Cek Foto
                      </span>
                    </div>

                    {item.fotoDataUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.fotoDataUrl}
                        alt={`Foto sampah ${item.namaWarga}`}
                        className="mt-2.5 h-36 w-full rounded-xl object-cover ring-1 ring-ink/10"
                      />
                    )}

                    <h2 className="mt-2 text-base font-bold">{item.namaWarga}</h2>
                    {item.teleponWarga && (
                      <p className="text-[11px] font-medium text-forest">
                        HP/WA: {item.teleponWarga}
                      </p>
                    )}
                    <p className="mt-0.5 text-xs text-ink/75">{item.alamat}</p>
                    <p className="mt-0.5 text-xs text-ink/60">
                      Patokan: {item.patokan}
                    </p>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {item.materialIds.map((id) => {
                        const mat = daftarMaterial.find((m) => m.id === id);
                        return (
                          <span
                            key={id}
                            className="rounded-full bg-mint-soft px-2.5 py-0.5 text-[11px] font-semibold text-forest"
                          >
                            {mat?.nama ?? id}
                          </span>
                        );
                      })}
                      {skalaInfo && (
                        <span className="rounded-full bg-mint px-2.5 py-0.5 text-[11px] font-semibold text-ink/70">
                          {skalaInfo.label}
                        </span>
                      )}
                    </div>

                    <p className="mt-2.5 text-xs text-ink/70">
                      Estimasi:{" "}
                      <strong className="text-ink">
                        {rupiah(item.estimasiMin)} – {rupiah(item.estimasiMax)}
                      </strong>
                    </p>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setIdMauDitolak(item.id)}
                        className="rounded-xl bg-red-50 py-2.5 text-xs font-bold text-red-700 ring-1 ring-red-200 transition hover:bg-red-100"
                      >
                        Tolak + Alasan
                      </button>
                      <button
                        type="button"
                        onClick={() => bukaDetailPenugasan(item)}
                        className="rounded-xl bg-forest py-2.5 text-xs font-bold text-white transition hover:bg-forest-dark"
                      >
                        Verifikasi &amp; Tugaskan
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === "rute" && (
        <div className="flex flex-col gap-3">
          {PEKERJA.map((pekerja) => {
            const rute = urutkanAntreanPintar(daftarPesanan, pekerja.id);
            return (
              <div
                key={pekerja.id}
                className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-bold">{pekerja.nama}</h2>
                    <p className="text-[11px] text-ink/60">
                      {pekerja.armada} · Maks {pekerja.kapasitasKg} kg
                    </p>
                  </div>
                  <span className="rounded-full bg-mint-soft px-2.5 py-0.5 text-xs font-bold text-forest">
                    {rute.length} titik
                  </span>
                </div>

                {rute.length === 0 ? (
                  <p className="mt-2.5 rounded-xl bg-mint p-3 text-xs text-ink/60">
                    Tidak ada antrean rute aktif pada kurir ini.
                  </p>
                ) : (
                  <div className="mt-3 flex flex-col gap-2">
                    {rute.map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-xl bg-mint px-3 py-2 text-xs"
                      >
                        <div>
                          <p className="font-bold text-ink">
                            #{idx + 1} {item.namaWarga}{" "}
                            <span className="font-normal text-ink/60">
                              ({item.jarakKm} km)
                            </span>
                          </p>
                          <p className="text-[11px] text-ink/65">
                            Patokan: {item.patokan}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            item.status === "dijemput"
                              ? "bg-forest text-white"
                              : item.kloter === "berikutnya"
                                ? "bg-amber-soft text-amber-950"
                                : "bg-mint-soft text-forest"
                          }`}
                        >
                          {item.status === "dijemput"
                            ? "Sedang OTW"
                            : item.kloter === "berikutnya"
                              ? "Kloter 2"
                              : "Kloter Aktif"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === "gudang" && (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
            <h2 className="text-sm font-bold">Rekap Pembukuan Gudang Hari Ini</h2>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-mint p-2.5">
                <p className="text-[11px] text-ink/60">Transaksi</p>
                <p className="mt-0.5 text-sm font-extrabold text-ink">
                  {selesaiHariIni.length} rumah
                </p>
              </div>
              <div className="rounded-xl bg-mint p-2.5">
                <p className="text-[11px] text-ink/60">Stok Masuk</p>
                <p className="mt-0.5 text-sm font-extrabold text-ink">
                  {formatRingkasanMuatan(
                    rekapGudang.totalKg,
                    rekapGudang.totalLiter
                  )}
                </p>
              </div>
              <div className="rounded-xl bg-mint-soft p-2.5">
                <p className="text-[11px] text-forest">Kas Keluar</p>
                <p className="mt-0.5 text-sm font-extrabold text-forest-dark">
                  {rupiah(rekapGudang.totalKasKeluar)}
                </p>
              </div>
            </div>

            {Object.keys(rekapGudang.stokPerMaterial).length > 0 && (
              <div className="mt-3 border-t border-ink/10 pt-3">
                <p className="text-[11px] font-bold text-ink/55 uppercase">
                  Rincian Stok Masuk per Material
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                  {Object.entries(rekapGudang.stokPerMaterial).map(
                    ([matId, total]) => {
                      const mat = daftarMaterial.find((m) => m.id === matId);
                      if (!mat || !total) return null;
                      return (
                        <div
                          key={matId}
                          className="flex items-center justify-between rounded-lg bg-mint px-2.5 py-1.5"
                        >
                          <span>{mat.nama}</span>
                          <strong>
                            {total} {mat.satuan}
                          </strong>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
            <h2 className="text-sm font-bold">Atur Harga Beli Harian Lapak</h2>
            <p className="mt-0.5 text-xs text-ink/60">
              Perubahan harga otomatis berlaku di estimasi Portal Warga &amp;
              kalkulator timbang Kurir.
            </p>
            <div className="mt-3 flex flex-col gap-2">
              {daftarMaterial.map((mat) => (
                <div
                  key={mat.id}
                  className="flex items-center justify-between rounded-xl bg-mint px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-bold text-ink">{mat.nama}</p>
                    <p className="text-[11px] text-ink/60">per {mat.satuan}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUbahHarga(mat.id, mat.harga - 500)}
                      className="grid size-7 place-items-center rounded-lg bg-white font-bold ring-1 ring-ink/15"
                    >
                      -
                    </button>
                    <span className="w-20 text-center font-extrabold text-forest">
                      {rupiah(mat.harga)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUbahHarga(mat.id, mat.harga + 500)}
                      className="grid size-7 place-items-center rounded-lg bg-forest font-bold text-white"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {(selesaiHariIni.length > 0 || ditolakAtauKendala.length > 0) && (
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
              <h2 className="text-sm font-bold">Log Transaksi &amp; Kendala</h2>
              <div className="mt-2.5 flex flex-col gap-2 text-xs">
                {selesaiHariIni.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl bg-mint-soft px-3 py-2"
                  >
                    <div>
                      <p className="font-bold text-ink">
                        {item.namaWarga} ({item.nomorAntrean})
                      </p>
                      <p className="text-[11px] text-ink/65">
                        {formatRingkasanMuatan(
                          item.totalBeratKg,
                          item.totalVolumeLiter,
                          item.totalBerat
                        )}{" "}
                        · Kurir:{" "}
                        {PEKERJA.find((p) => p.id === item.pekerjaId)?.nama ?? "-"}
                      </p>
                    </div>
                    <strong className="text-forest-dark">
                      {rupiah(item.totalBayar ?? 0)}
                    </strong>
                  </div>
                ))}
                {ditolakAtauKendala.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-red-50 px-3 py-2 text-red-900 ring-1 ring-red-200"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-bold">
                        {item.namaWarga} ({item.nomorAntrean})
                      </p>
                      <span className="text-[10px] font-bold uppercase">
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px]">
                      {item.alasanPenolakan ?? item.catatanKendala}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
