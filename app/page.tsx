"use client";

import Link from "next/link";
import { useState } from "react";
import { useCycloStore } from "@/lib/useCycloStore";

export default function Home() {
  const { daftarPesanan, resetDataDemo } = useCycloStore();
  const [infoReset, setInfoReset] = useState(false);

  const menungguValidasi = daftarPesanan.filter((p) => p.status === "baru").length;
  const dalamRute = daftarPesanan.filter(
    (p) => p.status === "ditugaskan" || p.status === "dijemput"
  ).length;
  const selesaiHariIni = daftarPesanan.filter((p) => p.status === "selesai").length;

  function handleReset() {
    resetDataDemo();
    setInfoReset(true);
    setTimeout(() => setInfoReset(false), 2500);
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between bg-mint px-4 py-6 text-ink">
      <div className="flex flex-col gap-4">
        <div className="rounded-2xl bg-forest p-5 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="grid size-10 place-items-center rounded-xl bg-white text-base font-extrabold text-forest">
                C
              </span>
              <div>
                <h1 className="text-lg font-extrabold leading-tight">Cyclo</h1>
                <p className="text-xs text-emerald-100">
                  Smart Queue Rongsok · Tanpa GPS Live
                </p>
              </div>
            </div>
            <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold text-emerald-50">
              3 Portal Terpisah
            </span>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-emerald-50/95">
            Aplikasi penjemputan rongsok &amp; sampah terpilah berbasis{" "}
            <strong>Antrean Pintar (Smart Queue)</strong> dari titik terjauh ke
            terdekat menggunakan referensi <strong>Zona &amp; Patokan Teks</strong>{" "}
            tanpa pelacakan GPS <em>live</em> yang boros baterai.
          </p>

          <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-forest-dark/50 p-2.5 text-center text-[11px]">
            <div>
              <p className="text-emerald-200">Pengajuan</p>
              <p className="font-extrabold text-white">{menungguValidasi} baru</p>
            </div>
            <div>
              <p className="text-emerald-200">Rute Aktif</p>
              <p className="font-extrabold text-white">{dalamRute} rumah</p>
            </div>
            <div>
              <p className="text-emerald-200">Tuntas</p>
              <p className="font-extrabold text-white">{selesaiHariIni} selesai</p>
            </div>
          </div>
        </div>

        <div>
          <p className="px-1 text-xs font-bold tracking-wide text-ink/55 uppercase">
            Pilih Portal Sudut Pandang (POV)
          </p>
          <p className="mt-0.5 px-1 text-[11px] text-ink/60">
            Buka di 3 tab browser berbeda untuk mensimulasikan 3 perangkat yang saling
            tersinkronisasi otomatis.
          </p>

          <div className="mt-3 flex flex-col gap-3">
            <Link
              href="/warga"
              className="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/8 transition hover:ring-2 hover:ring-forest"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-mint-soft px-2.5 py-0.5 text-[10px] font-bold text-forest">
                    POV 1 · Penjual Sampah
                  </span>
                  <h2 className="mt-1.5 text-base font-extrabold text-ink group-hover:text-forest">
                    Portal Warga
                  </h2>
                  <p className="mt-1 text-xs text-ink/65">
                    Foto sampah terpilah, pilih material &amp; perkiraan volume, isi
                    zona serta patokan rumah tanpa GPS, lalu pantau posisi urutan
                    jemput &amp; struk pembayaran tunai.
                  </p>
                </div>
                <span className="mt-1 text-lg font-bold text-forest">→</span>
              </div>
            </Link>

            <Link
              href="/admin"
              className="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/8 transition hover:ring-2 hover:ring-forest"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-block rounded-full bg-amber-soft px-2.5 py-0.5 text-[10px] font-bold text-amber-950">
                      POV 2 · Pengelola Lapak
                    </span>
                    {menungguValidasi > 0 && (
                      <span className="rounded-full bg-forest px-2 py-0.5 text-[10px] font-bold text-white">
                        {menungguValidasi} perlu cek
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1.5 text-base font-extrabold text-ink group-hover:text-forest">
                    Portal Admin Rongsokan
                  </h2>
                  <p className="mt-1 text-xs text-ink/65">
                    Cek foto sampah warga, verifikasi zona/jarak patokan, tolak dengan
                    alasan jelas, tugaskan armada kurir sesuai kapasitas, serta pantau
                    rekap stok gudang &amp; harga beli harian.
                  </p>
                </div>
                <span className="mt-1 text-lg font-bold text-forest">→</span>
              </div>
            </Link>

            <Link
              href="/kurir"
              className="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/8 transition hover:ring-2 hover:ring-forest"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-forest-dark">
                      POV 3 · Kurir Lapangan
                    </span>
                    {dalamRute > 0 && (
                      <span className="rounded-full bg-forest px-2 py-0.5 text-[10px] font-bold text-white">
                        {dalamRute} antrean rute
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1.5 text-base font-extrabold text-ink group-hover:text-forest">
                    Portal Pengambil Rongsokan
                  </h2>
                  <p className="mt-1 text-xs text-ink/65">
                    Ikuti rute Smart Queue terjauh → terdekat hemat baterai, baca
                    patokan lokasi teks, timbang riil desimal &amp; tambah material
                    susulan di tempat, serta kelola modal tunai &amp; muatan bak.
                  </p>
                </div>
                <span className="mt-1 text-lg font-bold text-forest">→</span>
              </div>
            </Link>
          </div>
        </div>
      </div>

      <footer className="mt-6 flex flex-col items-center gap-2 border-t border-ink/10 pt-4 text-center">
        <button
          type="button"
          onClick={handleReset}
          className="rounded-full border border-ink/15 bg-white px-4 py-1.5 text-xs font-semibold text-ink/70 transition hover:border-forest hover:text-forest"
        >
          Reset Data Simulasi ke Awal
        </button>
        {infoReset && (
          <p className="text-[11px] font-semibold text-forest">
            Data simulasi berhasil dikembalikan ke kondisi awal.
          </p>
        )}
      </footer>
    </main>
  );
}
