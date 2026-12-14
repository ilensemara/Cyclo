"use client";

import { PekerjaFlow } from "@/app/_components/PekerjaFlow";
import { PortalHeader } from "@/app/_components/PortalHeader";
import { useCycloStore } from "@/lib/useCycloStore";

export default function KurirPage() {
  const {
    daftarPesanan,
    daftarMaterial,
    mulaiJalan,
    batalkanJalanKeAntrean,
    laporkanKendalaLokasi,
    selesaiBayar,
  } = useCycloStore();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-mint text-ink">
      <PortalHeader
        peranLabel="Pengambil Rongsok"
        subjudul="Smart Queue Terjauh → Terdekat · Patokan Teks"
      />
      <PekerjaFlow
        daftarPesanan={daftarPesanan}
        daftarMaterial={daftarMaterial}
        onMulaiJalan={mulaiJalan}
        onBatalkanJalan={batalkanJalanKeAntrean}
        onLaporkanKendala={laporkanKendalaLokasi}
        onSelesaiBayar={selesaiBayar}
      />
    </main>
  );
}
