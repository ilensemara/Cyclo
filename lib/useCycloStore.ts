"use client";

import { useCallback, useEffect, useState } from "react";
import {
  MATERIAL,
  PERMINTAAN_AWAL,
  type Material,
  type MaterialId,
  type PekerjaId,
  type Pesanan,
  type SkalaVolumeId,
  type ZonaId,
  cariZonaPatokan,
  hitungPerkiraanPendapatan,
  kurirSedangJalan,
  promosikanKloterJikaPerlu,
} from "./cyclo";

const STORAGE_KEY = "cyclo-mvp-state-v2";
const CHANNEL_NAME = "cyclo-mvp-sync";

type CycloPersistedState = {
  daftarPesanan: Pesanan[];
  daftarMaterial: Material[];
  pesananWargaId: string | null;
};

const DEFAULT_STATE: CycloPersistedState = {
  daftarPesanan: PERMINTAAN_AWAL,
  daftarMaterial: MATERIAL,
  pesananWargaId: null,
};

function bacaStorage(): CycloPersistedState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<CycloPersistedState>;
    return {
      daftarPesanan: Array.isArray(parsed.daftarPesanan)
        ? parsed.daftarPesanan
        : PERMINTAAN_AWAL,
      daftarMaterial: Array.isArray(parsed.daftarMaterial)
        ? parsed.daftarMaterial
        : MATERIAL,
      pesananWargaId:
        typeof parsed.pesananWargaId === "string" ? parsed.pesananWargaId : null,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function simpanStorage(next: CycloPersistedState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    if ("BroadcastChannel" in window) {
      const bc = new BroadcastChannel(CHANNEL_NAME);
      bc.postMessage({ type: "SYNC" });
      bc.close();
    }
  } catch {
    // Abaikan jika kuota localStorage penuh pada perangkat uji
  }
}

export function useCycloStore() {
  const [state, setState] = useState<CycloPersistedState>(DEFAULT_STATE);
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    setState(bacaStorage());
    setSiap(true);

    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === STORAGE_KEY) {
        setState(bacaStorage());
      }
    };

    window.addEventListener("storage", handleStorage);

    let bc: BroadcastChannel | null = null;
    if ("BroadcastChannel" in window) {
      bc = new BroadcastChannel(CHANNEL_NAME);
      bc.onmessage = () => {
        setState(bacaStorage());
      };
    }

    return () => {
      window.removeEventListener("storage", handleStorage);
      bc?.close();
    };
  }, []);

  const mutasi = useCallback(
    (updater: (prev: CycloPersistedState) => CycloPersistedState) => {
      setState((prev) => {
        const terkini = typeof window !== "undefined" && siap ? bacaStorage() : prev;
        const next = updater(terkini);
        simpanStorage(next);
        return next;
      });
    },
    [siap]
  );

  const tambahPengajuanWarga = useCallback(
    (data: {
      namaWarga: string;
      teleponWarga: string;
      zonaId: ZonaId;
      alamat: string;
      patokan: string;
      waktuJemput: string;
      skalaVolume: SkalaVolumeId;
      materialIds: MaterialId[];
      namaFoto: string | null;
      fotoDataUrl: string | null;
    }) => {
      mutasi((prev) => {
        const { min, max } = hitungPerkiraanPendapatan(
          data.materialIds,
          data.skalaVolume,
          prev.daftarMaterial
        );
        const zona = cariZonaPatokan(data.zonaId);
        const maxId = prev.daftarPesanan.reduce(
          (maks, item) => Math.max(maks, Number(item.id) || 1020),
          1023
        );
        const nomorUrut = maxId + 1;
        const baru: Pesanan = {
          id: String(nomorUrut),
          nomorAntrean: `#19 - ${nomorUrut}`,
          namaWarga: data.namaWarga.trim(),
          teleponWarga: data.teleponWarga.trim(),
          zonaId: data.zonaId,
          alamat: data.alamat.trim(),
          patokan: data.patokan.trim(),
          waktuJemput: data.waktuJemput,
          skalaVolume: data.skalaVolume,
          jarakKm: zona.jarakReferensiKm,
          materialIds: data.materialIds,
          estimasiMin: min,
          estimasiMax: max,
          status: "baru",
          namaFoto: data.namaFoto,
          fotoDataUrl: data.fotoDataUrl,
          waktuDibuat: new Date().toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        };
        return {
          ...prev,
          daftarPesanan: [baru, ...prev.daftarPesanan],
          pesananWargaId: baru.id,
        };
      });
    },
    [mutasi]
  );

  const batalkanPengajuanWarga = useCallback(
    (id: string) => {
      mutasi((prev) => ({
        ...prev,
        daftarPesanan: prev.daftarPesanan.map((item) =>
          item.id === id && item.status === "baru"
            ? { ...item, status: "dibatalkan" }
            : item
        ),
        pesananWargaId: prev.pesananWargaId === id ? null : prev.pesananWargaId,
      }));
    },
    [mutasi]
  );

  const pilihPesananWarga = useCallback(
    (id: string | null) => {
      mutasi((prev) => ({ ...prev, pesananWargaId: id }));
    },
    [mutasi]
  );

  const tolakPermintaan = useCallback(
    (id: string, alasanPenolakan: string) => {
      mutasi((prev) => ({
        ...prev,
        daftarPesanan: prev.daftarPesanan.map((item) =>
          item.id === id
            ? {
                ...item,
                status: "ditolak",
                alasanPenolakan: alasanPenolakan.trim() || "Belum memenuhi kriteria jemput.",
              }
            : item
        ),
      }));
    },
    [mutasi]
  );

  const tugaskanPekerja = useCallback(
    (
      id: string,
      pekerjaId: PekerjaId,
      opsi?: { zonaId?: ZonaId; jarakKm?: number }
    ) => {
      mutasi((prev) => {
        const sedangDiJalan = kurirSedangJalan(prev.daftarPesanan, pekerjaId);
        const kloter = sedangDiJalan ? "berikutnya" : "aktif";
        return {
          ...prev,
          daftarPesanan: prev.daftarPesanan.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: "ditugaskan",
                  pekerjaId,
                  kloter,
                  zonaId: opsi?.zonaId ?? item.zonaId,
                  jarakKm:
                    opsi?.jarakKm !== undefined && opsi.jarakKm > 0
                      ? Math.round(opsi.jarakKm * 10) / 10
                      : item.jarakKm,
                }
              : item
          ),
        };
      });
    },
    [mutasi]
  );

  const mulaiJalan = useCallback(
    (id: string) => {
      mutasi((prev) => ({
        ...prev,
        daftarPesanan: prev.daftarPesanan.map((item) =>
          item.id === id ? { ...item, status: "dijemput", kloter: "aktif" } : item
        ),
      }));
    },
    [mutasi]
  );

  const batalkanJalanKeAntrean = useCallback(
    (id: string) => {
      mutasi((prev) => ({
        ...prev,
        daftarPesanan: prev.daftarPesanan.map((item) =>
          item.id === id && item.status === "dijemput"
            ? { ...item, status: "ditugaskan" }
            : item
        ),
      }));
    },
    [mutasi]
  );

  const laporkanKendalaLokasi = useCallback(
    (id: string, catatanKendala: string) => {
      mutasi((prev) => {
        const target = prev.daftarPesanan.find((p) => p.id === id);
        let diperbarui = prev.daftarPesanan.map((item) =>
          item.id === id
            ? {
                ...item,
                status: "kendala" as const,
                catatanKendala:
                  catatanKendala.trim() || "Warga tidak berada di lokasi saat kurir tiba.",
              }
            : item
        );
        if (target?.pekerjaId) {
          diperbarui = promosikanKloterJikaPerlu(diperbarui, target.pekerjaId);
        }
        return { ...prev, daftarPesanan: diperbarui };
      });
    },
    [mutasi]
  );

  const selesaiBayar = useCallback(
    (
      id: string,
      payload: {
        beratRiil: Partial<Record<MaterialId, number>>;
        materialIds: MaterialId[];
        totalBerat: number;
        totalBeratKg: number;
        totalVolumeLiter: number;
        totalBayar: number;
      }
    ) => {
      mutasi((prev) => {
        const target = prev.daftarPesanan.find((p) => p.id === id);
        let diperbarui = prev.daftarPesanan.map((item) =>
          item.id === id
            ? {
                ...item,
                status: "selesai" as const,
                materialIds: payload.materialIds,
                beratRiil: payload.beratRiil,
                totalBerat: payload.totalBerat,
                totalBeratKg: payload.totalBeratKg,
                totalVolumeLiter: payload.totalVolumeLiter,
                totalBayar: payload.totalBayar,
              }
            : item
        );
        if (target?.pekerjaId) {
          diperbarui = promosikanKloterJikaPerlu(diperbarui, target.pekerjaId);
        }
        return { ...prev, daftarPesanan: diperbarui };
      });
    },
    [mutasi]
  );

  const ubahHargaMaterial = useCallback(
    (materialId: MaterialId, hargaBaru: number) => {
      if (!Number.isFinite(hargaBaru) || hargaBaru < 500) return;
      mutasi((prev) => ({
        ...prev,
        daftarMaterial: prev.daftarMaterial.map((m) =>
          m.id === materialId ? { ...m, harga: Math.round(hargaBaru) } : m
        ),
      }));
    },
    [mutasi]
  );

  const resetDataDemo = useCallback(() => {
    simpanStorage(DEFAULT_STATE);
    setState(DEFAULT_STATE);
  }, []);

  return {
    siap,
    daftarPesanan: state.daftarPesanan,
    daftarMaterial: state.daftarMaterial,
    pesananWargaId: state.pesananWargaId,
    tambahPengajuanWarga,
    batalkanPengajuanWarga,
    pilihPesananWarga,
    tolakPermintaan,
    tugaskanPekerja,
    mulaiJalan,
    batalkanJalanKeAntrean,
    laporkanKendalaLokasi,
    selesaiBayar,
    ubahHargaMaterial,
    resetDataDemo,
  };
}
