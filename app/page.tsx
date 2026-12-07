"use client";

import { useState } from "react";
import {
  PERMINTAAN_AWAL,
  type MaterialId,
  type PekerjaId,
  type Pesanan,
  hitungPerkiraanPendapatan,
} from "@/lib/cyclo";
import { PekerjaFlow } from "./_components/PekerjaFlow";
import { PemilikFlow } from "./_components/PemilikFlow";
import { WargaFlow } from "./_components/WargaFlow";

type Peran = "warga" | "pemilik" | "pekerja";

export default function Home() {
  const [peran, setPeran] = useState<Peran>("warga");
  const [daftarPesanan, setDaftarPesanan] = useState<Pesanan[]>(PERMINTAAN_AWAL);
  const [pesananWargaId, setPesananWargaId] = useState<string | null>(null);

  const pesananWargaAktif =
    daftarPesanan.find((item) => item.id === pesananWargaId) ?? null;

  const jumlahBaru = daftarPesanan.filter((item) => item.status === "baru").length;
  const jumlahTugasKurir = daftarPesanan.filter(
    (item) => item.status === "ditugaskan" || item.status === "dijemput"
  ).length;

  function tambahPengajuanWarga(data: {
    materialIds: MaterialId[];
    alamat: string;
    patokan: string;
    namaFoto: string | null;
  }) {
    const { min, max } = hitungPerkiraanPendapatan(data.materialIds);
    const nomorUrut = 1024 + daftarPesanan.length - PERMINTAAN_AWAL.length;
    const baru: Pesanan = {
      id: String(nomorUrut),
      nomorAntrean: `#19 - ${nomorUrut}`,
      namaWarga: "Ibu Rina Marlina",
      alamat: data.alamat,
      patokan: data.patokan,
      jarakKm: 2.5,
      materialIds: data.materialIds,
      estimasiMin: min,
      estimasiMax: max,
      status: "baru",
      namaFoto: data.namaFoto,
    };
    setDaftarPesanan((prev) => [baru, ...prev]);
    setPesananWargaId(baru.id);
  }

  function tolakPermintaan(id: string) {
    setDaftarPesanan((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: "ditolak" } : item))
    );
  }

  function tugaskanPekerja(id: string, pekerjaId: PekerjaId) {
    setDaftarPesanan((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "ditugaskan", pekerjaId } : item
      )
    );
  }

  function mulaiJalan(id: string) {
    setDaftarPesanan((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: "dijemput" } : item))
    );
  }

  function selesaiBayar(id: string, totalBerat: number, totalBayar: number) {
    setDaftarPesanan((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: "selesai", totalBerat, totalBayar }
          : item
      )
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-mint text-ink">
      <header className="px-4 pt-5 pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-forest text-sm font-extrabold text-white">
              C
            </span>
            <div>
              <p className="text-sm font-extrabold leading-tight">Cyclo</p>
              <p className="text-[11px] text-ink/60">Smart Queue Rongsok MVP</p>
            </div>
          </div>
          <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-forest ring-1 ring-ink/10">
            Satu Hub
          </span>
        </div>

        <nav
          aria-label="Pilih peran"
          className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl bg-white p-1 shadow-sm ring-1 ring-ink/5"
        >
          <button
            type="button"
            onClick={() => setPeran("warga")}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              peran === "warga"
                ? "bg-forest text-white"
                : "text-ink/70 hover:bg-mint"
            }`}
          >
            Warga
          </button>
          <button
            type="button"
            onClick={() => setPeran("pemilik")}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              peran === "pemilik"
                ? "bg-forest text-white"
                : "text-ink/70 hover:bg-mint"
            }`}
          >
            Toko ({jumlahBaru})
          </button>
          <button
            type="button"
            onClick={() => setPeran("pekerja")}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              peran === "pekerja"
                ? "bg-forest text-white"
                : "text-ink/70 hover:bg-mint"
            }`}
          >
            Kurir ({jumlahTugasKurir})
          </button>
        </nav>
      </header>

      {peran === "warga" && (
        <WargaFlow
          pesananAktif={pesananWargaAktif}
          onKirimPengajuan={tambahPengajuanWarga}
          onBuatBaru={() => setPesananWargaId(null)}
        />
      )}
      {peran === "pemilik" && (
        <PemilikFlow
          daftarPesanan={daftarPesanan}
          onTolak={tolakPermintaan}
          onTugaskan={tugaskanPekerja}
        />
      )}
      {peran === "pekerja" && (
        <PekerjaFlow
          daftarPesanan={daftarPesanan}
          onMulaiJalan={mulaiJalan}
          onSelesaiBayar={selesaiBayar}
        />
      )}
    </main>
  );
}
