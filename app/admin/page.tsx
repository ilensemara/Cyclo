"use client";

import { PemilikFlow } from "@/app/_components/PemilikFlow";
import { PortalHeader } from "@/app/_components/PortalHeader";
import { useCycloStore } from "@/lib/useCycloStore";

export default function AdminPage() {
  const {
    daftarPesanan,
    daftarMaterial,
    tolakPermintaan,
    tugaskanPekerja,
    ubahHargaMaterial,
  } = useCycloStore();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-mint text-ink">
      <PortalHeader
        peranLabel="Admin Rongsokan"
        subjudul="Rongsok Berkah Jaya · Pusat Validasi & Gudang"
      />
      <PemilikFlow
        daftarPesanan={daftarPesanan}
        daftarMaterial={daftarMaterial}
        onTolak={tolakPermintaan}
        onTugaskan={tugaskanPekerja}
        onUbahHarga={ubahHargaMaterial}
      />
    </main>
  );
}
