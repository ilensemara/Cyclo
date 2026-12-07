"use client";

import { useState } from "react";
import {
  MATERIAL,
  PEKERJA,
  type PekerjaId,
  type Pesanan,
  rupiah,
} from "@/lib/cyclo";

type Props = {
  daftarPesanan: Pesanan[];
  onTolak: (id: string) => void;
  onTugaskan: (id: string, pekerjaId: PekerjaId) => void;
};

export function PemilikFlow({ daftarPesanan, onTolak, onTugaskan }: Props) {
  const [pesananDipilihId, setPesananDipilihId] = useState<string | null>(null);
  const [pekerjaDipilih, setPekerjaDipilih] = useState<PekerjaId>("mas-asep");

  const permintaanBaru = daftarPesanan.filter((p) => p.status === "baru");
  const sudahDitugaskan = daftarPesanan.filter(
    (p) => p.status === "ditugaskan" || p.status === "dijemput"
  );
  const pesananDetail = daftarPesanan.find((p) => p.id === pesananDipilihId) ?? null;

  function namaMaterial(ids: Pesanan["materialIds"]) {
    return ids
      .map((id) => MATERIAL.find((m) => m.id === id)?.nama ?? id)
      .join(", ");
  }

  if (pesananDetail) {
    const pekerjaAktif = PEKERJA.find((p) => p.id === pekerjaDipilih);
    return (
      <div className="flex flex-1 flex-col gap-4 px-4 pb-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-forest">Rongsok Berkah Jaya</p>
            <h2 className="text-lg font-bold">Pemilik Toko Detail Pesanan</h2>
          </div>
          <button
            type="button"
            onClick={() => setPesananDipilihId(null)}
            className="rounded-full border border-ink/15 px-3 py-1 text-xs font-medium"
          >
            Kembali
          </button>
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-mint-soft px-2.5 py-1 text-xs font-bold text-forest">
              {pesananDetail.nomorAntrean}
            </span>
            <span className="text-xs text-ink/60">{pesananDetail.jarakKm} km dari hub</span>
          </div>
          <h3 className="mt-2 text-base font-bold">{pesananDetail.namaWarga}</h3>
          <p className="text-xs text-ink/70">{pesananDetail.alamat}</p>
          <p className="mt-1 text-xs text-ink/60">Patokan: {pesananDetail.patokan}</p>

          <div className="mt-3 rounded-xl bg-mint p-3 text-xs">
            <p className="font-semibold text-ink/70">Material: {namaMaterial(pesananDetail.materialIds)}</p>
            <p className="mt-1 font-bold text-forest">
              Estimasi: {rupiah(pesananDetail.estimasiMin)} - {rupiah(pesananDetail.estimasiMax)}
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
          <h3 className="text-sm font-bold">Siapa yang menjemput?</h3>
          <p className="mt-0.5 text-xs text-ink/60">
            Pilih pekerja lapangan yang sedang tersedia untuk rute ini.
          </p>

          <div className="mt-3 flex flex-col gap-2">
            {PEKERJA.map((pekerja) => {
              const aktif = pekerja.id === pekerjaDipilih;
              return (
                <button
                  key={pekerja.id}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => setPekerjaDipilih(pekerja.id)}
                  className={`flex items-center justify-between rounded-xl p-3.5 text-left ring-1 transition ${
                    aktif
                      ? "bg-mint-soft ring-2 ring-forest"
                      : "bg-white ring-ink/10 hover:ring-ink/25"
                  }`}
                >
                  <div>
                    <p className="text-sm font-bold">{pekerja.nama}</p>
                    <p className="text-xs text-ink/65">{pekerja.peran}</p>
                    <p className="mt-0.5 text-[11px] text-ink/55">
                      {pekerja.area} · {pekerja.telepon}
                    </p>
                  </div>
                  <span
                    className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                      aktif ? "bg-forest text-white" : "border border-ink/20 text-transparent"
                    }`}
                  >
                    ✓
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onTugaskan(pesananDetail.id, pekerjaDipilih);
            setPesananDipilihId(null);
          }}
          className="w-full rounded-xl bg-forest py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-forest-dark"
        >
          Kirim ke {pekerjaAktif?.nama ?? "Pekerja"}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 pb-8">
      <div className="flex items-center justify-between rounded-2xl bg-forest p-4 text-white shadow-sm">
        <div>
          <p className="text-xs text-emerald-100">Rongsok Berkah Jaya · Admin</p>
          <h1 className="text-lg font-bold">Permintaan Baru</h1>
        </div>
        <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
          {permintaanBaru.length} menunggu
        </span>
      </div>

      {permintaanBaru.length === 0 ? (
        <div className="rounded-2xl bg-white p-6 text-center text-sm text-ink/65 shadow-sm ring-1 ring-ink/5">
          Semua permintaan baru sudah diproses. Ajukan setoran baru dari tab{" "}
          <strong>Warga</strong> untuk menguji ulang alur ini.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {permintaanBaru.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-forest">{item.nomorAntrean}</span>
                <span className="rounded-full bg-amber-soft px-2.5 py-0.5 font-semibold text-amber-900">
                  Perlu Validasi
                </span>
              </div>
              <h2 className="mt-1.5 text-base font-bold">{item.namaWarga}</h2>
              <p className="text-xs text-ink/70">{item.alamat}</p>
              <p className="mt-0.5 text-xs text-ink/55">Patokan: {item.patokan}</p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {item.materialIds.map((id) => {
                  const mat = MATERIAL.find((m) => m.id === id);
                  return (
                    <span
                      key={id}
                      className="rounded-full bg-mint-soft px-2.5 py-0.5 text-[11px] font-semibold text-forest"
                    >
                      {mat?.nama ?? id}
                    </span>
                  );
                })}
              </div>

              <p className="mt-3 text-xs text-ink/70">
                Estimasi Pendapatan:{" "}
                <strong className="text-ink">
                  {rupiah(item.estimasiMin)} - {rupiah(item.estimasiMax)}
                </strong>
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onTolak(item.id)}
                  className="rounded-xl bg-red-50 py-2.5 text-xs font-bold text-red-700 ring-1 ring-red-200 transition hover:bg-red-100"
                >
                  Tolak
                </button>
                <button
                  type="button"
                  onClick={() => setPesananDipilihId(item.id)}
                  className="rounded-xl bg-forest py-2.5 text-xs font-bold text-white transition hover:bg-forest-dark"
                >
                  Terima Permintaan
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {sudahDitugaskan.length > 0 && (
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
          <h3 className="text-xs font-bold tracking-wide text-ink/55 uppercase">
            Sudah Ditugaskan ke Kurir ({sudahDitugaskan.length})
          </h3>
          <div className="mt-2 flex flex-col gap-2">
            {sudahDitugaskan.map((item) => {
              const pekerja = PEKERJA.find((p) => p.id === item.pekerjaId);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl bg-mint px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold">{item.namaWarga}</p>
                    <p className="text-ink/60">{item.nomorAntrean}</p>
                  </div>
                  <span className="rounded-full bg-mint-soft px-2.5 py-0.5 font-semibold text-forest">
                    {pekerja?.nama ?? "Kurir"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
