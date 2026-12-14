"use client";

import { PortalHeader } from "@/app/_components/PortalHeader";
import { WargaFlow } from "@/app/_components/WargaFlow";
import { useCycloStore } from "@/lib/useCycloStore";

export default function WargaPage() {
  const {
    daftarPesanan,
    daftarMaterial,
    pesananWargaId,
    tambahPengajuanWarga,
    batalkanPengajuanWarga,
    pilihPesananWarga,
  } = useCycloStore();

  const pesananWargaAktif =
    daftarPesanan.find((item) => item.id === pesananWargaId) ?? null;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-mint text-ink">
      <PortalHeader
        peranLabel="Portal Warga"
        subjudul="Jual Rongsok Terpilah · Tanpa GPS Live"
      />
      <WargaFlow
        daftarPesanan={daftarPesanan}
        daftarMaterial={daftarMaterial}
        pesananAktif={pesananWargaAktif}
        onKirimPengajuan={tambahPengajuanWarga}
        onBatalkanPengajuan={batalkanPengajuanWarga}
        onPilihPesanan={(id) => pilihPesananWarga(id)}
        onBuatBaru={() => pilihPesananWarga(null)}
      />
    </main>
  );
}
