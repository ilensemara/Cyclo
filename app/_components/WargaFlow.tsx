"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  FOTO_CONTOH_DATA_URL,
  SKALA_VOLUME,
  ZONA_PATOKAN,
  type Material,
  type MaterialId,
  type Pesanan,
  type SkalaVolumeId,
  type ZonaId,
  cariZonaPatokan,
  formatRingkasanMuatan,
  hitungPerkiraanPendapatan,
  hitungPosisiAntrean,
  rupiah,
  validasiFoto,
  validasiPengajuan,
} from "@/lib/cyclo";

type LangkahWarga =
  | "beranda"
  | "memindai"
  | "pilih-material"
  | "estimasi"
  | "antrean";

const PILIHAN_WAKTU = [
  "Pagi (08.00 - 11.00)",
  "Siang (11.00 - 14.00)",
  "Sore (14.00 - 17.00)",
  "Fleksibel (Ada di rumah)",
];

type Props = {
  daftarPesanan: Pesanan[];
  daftarMaterial: Material[];
  pesananAktif: Pesanan | null;
  onKirimPengajuan: (data: {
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
  }) => void;
  onBatalkanPengajuan: (id: string) => void;
  onPilihPesanan: (id: string) => void;
  onBuatBaru: () => void;
};

/** Kompres gambar unggahan agar tetap ringan disimpan lintas-tab di browser. */
function kompresGambarKeDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file foto."));
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const maksLebar = 640;
        const rasio = img.width > maksLebar ? maksLebar / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * rasio));
        canvas.height = Math.max(1, Math.round(img.height * rasio));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function WargaFlow({
  daftarPesanan,
  daftarMaterial,
  pesananAktif,
  onKirimPengajuan,
  onBatalkanPengajuan,
  onPilihPesanan,
  onBuatBaru,
}: Props) {
  const [langkah, setLangkah] = useState<LangkahWarga>(
    pesananAktif ? "antrean" : "beranda"
  );
  const [materialDipilih, setMaterialDipilih] = useState<MaterialId[]>([
    "botol-plastik",
    "kaleng",
  ]);
  const [skalaVolume, setSkalaVolume] = useState<SkalaVolumeId>("sedang");
  const [namaWarga, setNamaWarga] = useState("Ibu Rina Marlina");
  const [teleponWarga, setTeleponWarga] = useState("0812-8899-1021");
  const [zonaId, setZonaId] = useState<ZonaId>("zona-melati");
  const [alamat, setAlamat] = useState("Jl. Melati No. 4, RT 02/RW 04");
  const [patokan, setPatokan] = useState("Depan gapura Jl Melati, samping pos ronda");
  const [waktuJemput, setWaktuJemput] = useState(PILIHAN_WAKTU[0]);
  const [ubahDataLokasi, setUbahDataLokasi] = useState(false);
  const [namaFoto, setNamaFoto] = useState<string | null>(null);
  const [pratinjauFoto, setPratinjauFoto] = useState<string | null>(null);
  const [galatFoto, setGalatFoto] = useState<string | null>(null);
  const [galatForm, setGalatForm] = useState<string | null>(null);
  const inputFotoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (pesananAktif) {
      setLangkah("antrean");
    }
  }, [pesananAktif]);

  useEffect(() => {
    if (langkah !== "memindai") return;
    const timer = setTimeout(() => {
      setLangkah("pilih-material");
    }, 800);
    return () => clearTimeout(timer);
  }, [langkah]);

  const estimasi = useMemo(() => {
    if (materialDipilih.length === 0) return null;
    return hitungPerkiraanPendapatan(materialDipilih, skalaVolume, daftarMaterial);
  }, [materialDipilih, skalaVolume, daftarMaterial]);

  const zonaDipilih = useMemo(() => cariZonaPatokan(zonaId), [zonaId]);

  const posisiAntrean = useMemo(() => {
    if (!pesananAktif) return null;
    return hitungPosisiAntrean(daftarPesanan, pesananAktif.id);
  }, [daftarPesanan, pesananAktif]);

  const riwayatWarga = useMemo(
    () => daftarPesanan.filter((p) => p.status !== "dibatalkan"),
    [daftarPesanan]
  );

  async function prosesFileFoto(file: File | undefined) {
    if (!file) return;
    const error = validasiFoto(file);
    if (error) {
      setGalatFoto(error);
      return;
    }
    setGalatFoto(null);
    setNamaFoto(file.name);
    try {
      const dataUrl = await kompresGambarKeDataUrl(file);
      setPratinjauFoto(dataUrl);
      setLangkah("memindai");
    } catch {
      setGalatFoto("Gagal memproses foto. Silakan coba gambar lain.");
    }
  }

  function pakaiFotoContoh() {
    setGalatFoto(null);
    setNamaFoto("contoh-rongsok-terpilah.svg");
    setPratinjauFoto(FOTO_CONTOH_DATA_URL);
    setLangkah("memindai");
  }

  function toggleMaterial(id: MaterialId) {
    setMaterialDipilih((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleKirim() {
    const error = validasiPengajuan(alamat, patokan, materialDipilih, {
      namaWarga,
      teleponWarga,
    });
    if (error) {
      setGalatForm(error);
      setUbahDataLokasi(true);
      return;
    }
    setGalatForm(null);
    onKirimPengajuan({
      namaWarga,
      teleponWarga,
      zonaId,
      alamat,
      patokan,
      waktuJemput,
      skalaVolume,
      materialIds: materialDipilih,
      namaFoto,
      fotoDataUrl: pratinjauFoto ?? FOTO_CONTOH_DATA_URL,
    });
    setLangkah("antrean");
  }

  function handleReset() {
    onBuatBaru();
    setNamaFoto(null);
    setPratinjauFoto(null);
    setGalatForm(null);
    setGalatFoto(null);
    setLangkah("beranda");
  }

  function perbaikiDanAjukanUlang(pesanan: Pesanan) {
    setNamaWarga(pesanan.namaWarga);
    setTeleponWarga(pesanan.teleponWarga ?? "0812-8899-1021");
    setZonaId(pesanan.zonaId ?? "zona-melati");
    setAlamat(pesanan.alamat);
    setPatokan(pesanan.patokan);
    setWaktuJemput(pesanan.waktuJemput ?? PILIHAN_WAKTU[0]);
    setSkalaVolume(pesanan.skalaVolume ?? "sedang");
    setMaterialDipilih(pesanan.materialIds);
    setNamaFoto(pesanan.namaFoto ?? null);
    setPratinjauFoto(pesanan.fotoDataUrl ?? FOTO_CONTOH_DATA_URL);
    setUbahDataLokasi(true);
    onBuatBaru();
    setLangkah("estimasi");
  }

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 pb-8">
      {langkah === "beranda" && (
        <>
          <div className="rounded-2xl bg-forest p-5 text-white shadow-sm">
            <p className="text-xs text-emerald-100">
              Jemput Rongsok Terpilah · Hemat Baterai Tanpa GPS
            </p>
            <h1 className="mt-1 text-xl font-bold">Halo, {namaWarga}</h1>
            <p className="mt-1 text-xs text-emerald-100/90">
              Foto rongsok terpilah di rumah, pilih perkiraan jumlah &amp; zona
              patokan, lalu kurir menjemput sesuai urutan Smart Queue.
            </p>

            <input
              ref={inputFotoRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => prosesFileFoto(e.target.files?.[0])}
            />

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => inputFotoRef.current?.click()}
                className="w-full rounded-xl bg-white py-3 text-sm font-bold text-forest shadow-sm transition hover:bg-emerald-50"
              >
                Unggah / Foto Sampah Terpilah
              </button>
              <button
                type="button"
                onClick={pakaiFotoContoh}
                className="w-full rounded-xl border border-white/30 bg-forest-dark/40 py-2 text-xs font-medium text-white transition hover:bg-forest-dark/60"
              >
                Coba Cepat dengan Foto Contoh
              </button>
            </div>
            {galatFoto && (
              <p className="mt-2 rounded-lg bg-red-600/90 px-3 py-1.5 text-xs text-white">
                {galatFoto}
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Harga Beli Lapak Hari Ini</h2>
              <span className="text-[11px] font-medium text-forest">
                Bayar tunai di rumah
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {daftarMaterial.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl bg-mint px-3 py-2 text-xs ring-1 ring-ink/5"
                >
                  <p className="font-semibold text-ink">{m.nama}</p>
                  <p className="font-bold text-forest">
                    {rupiah(m.harga)}/{m.satuan}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Panduan Foto Sampah</h2>
              <span className="text-[11px] font-medium text-forest">
                Agar lolos validasi lapak
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-mint-soft p-3 ring-1 ring-forest/15">
                <span className="inline-block rounded-full bg-forest px-2 py-0.5 text-[10px] font-bold text-white">
                  Contoh Benar
                </span>
                <p className="mt-2 text-xs font-semibold text-ink">
                  Terlihat jelas &amp; terpilah
                </p>
                <p className="mt-0.5 text-[11px] text-ink/65">
                  Kardus, botol plastik, atau kaleng diletakkan terpisah di tempat
                  terang.
                </p>
              </div>
              <div className="rounded-xl bg-red-50 p-3 ring-1 ring-red-200">
                <span className="inline-block rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                  Ditolak
                </span>
                <p className="mt-2 text-xs font-semibold text-ink">
                  Gelap atau tercampur
                </p>
                <p className="mt-0.5 text-[11px] text-ink/65">
                  Foto buram, terlalu jauh, atau masih bercampur sampah dapur basah.
                </p>
              </div>
            </div>
          </div>

          {riwayatWarga.length > 0 && (
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
              <h2 className="text-sm font-bold">Pantau Pengajuan &amp; Riwayat</h2>
              <p className="mt-0.5 text-[11px] text-ink/60">
                Ketuk salah satu pengajuan untuk melihat posisi antrean atau struk
                timbangan.
              </p>
              <div className="mt-2.5 flex flex-col gap-2">
                {riwayatWarga.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onPilihPesanan(item.id);
                      setLangkah("antrean");
                    }}
                    className="flex items-center justify-between rounded-xl bg-mint px-3 py-2.5 text-left text-xs ring-1 ring-ink/5 transition hover:ring-forest"
                  >
                    <div>
                      <p className="font-bold text-ink">
                        {item.nomorAntrean} · {item.namaWarga}
                      </p>
                      <p className="text-[11px] text-ink/60">{item.alamat}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        item.status === "selesai"
                          ? "bg-forest text-white"
                          : item.status === "ditolak" || item.status === "kendala"
                            ? "bg-red-100 text-red-700"
                            : "bg-mint-soft text-forest"
                      }`}
                    >
                      {item.status === "baru" && "Menunggu"}
                      {item.status === "ditugaskan" && "Dalam Antrean"}
                      {item.status === "dijemput" && "Kurir OTW"}
                      {item.status === "selesai" &&
                        (item.totalBayar ? rupiah(item.totalBayar) : "Selesai")}
                      {item.status === "ditolak" && "Ditolak"}
                      {item.status === "kendala" && "Kendala"}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {langkah === "memindai" && (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-ink/5">
          {pratinjauFoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={pratinjauFoto}
              alt="Pratinjau foto sampah warga"
              className="h-44 w-full rounded-xl object-cover ring-1 ring-ink/10"
            />
          ) : (
            <div className="flex h-44 w-full flex-col items-center justify-center rounded-xl bg-mint-soft text-forest ring-1 ring-forest/15">
              <span className="text-3xl font-bold">♻</span>
              <span className="mt-1 text-xs font-medium">
                {namaFoto ?? "Foto Rongsok"}
              </span>
            </div>
          )}
          <div className="mt-5 size-8 animate-spin rounded-full border-4 border-mint-soft border-t-forest" />
          <h2 className="mt-4 text-base font-bold">Menyiapkan foto untuk validasi...</h2>
          <p className="mt-1 text-xs text-ink/60">
            Foto akan disertakan langsung ke Admin Lapak &amp; Kurir Penjemput.
          </p>
          <button
            type="button"
            onClick={() => setLangkah("pilih-material")}
            className="mt-5 rounded-full border border-ink/15 px-4 py-1.5 text-xs font-medium text-ink/70"
          >
            Lanjut Sekarang
          </button>
        </div>
      )}

      {langkah === "pilih-material" && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-forest">Langkah 1 dari 2</p>
              <h2 className="text-lg font-bold">Pilih Material &amp; Perkiraan Jumlah</h2>
            </div>
            <button
              type="button"
              onClick={() => setLangkah("beranda")}
              className="rounded-full border border-ink/15 bg-white px-3 py-1 text-xs font-medium"
            >
              Foto Ulang
            </button>
          </div>

          <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-ink/5">
            <p className="px-1 pb-2 text-[11px] font-bold tracking-wide text-ink/50 uppercase">
              Jenis Material di Foto
            </p>
            <div className="flex flex-col gap-2">
              {daftarMaterial.map((item) => {
                const aktif = materialDipilih.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={aktif}
                    onClick={() => toggleMaterial(item.id)}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left ring-1 transition ${
                      aktif
                        ? "bg-mint-soft ring-2 ring-forest"
                        : "bg-white ring-ink/10 hover:ring-ink/25"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold">{item.nama}</p>
                      <p className="text-xs text-ink/60">
                        {rupiah(item.harga)}/{item.satuan} · {item.keterangan}
                      </p>
                    </div>
                    <span
                      className={`grid size-6 shrink-0 place-items-center rounded-md text-xs font-bold ${
                        aktif
                          ? "bg-forest text-white"
                          : "border border-ink/25 text-transparent"
                      }`}
                    >
                      ✓
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-ink/5">
            <p className="text-[11px] font-bold tracking-wide text-ink/50 uppercase">
              Perkiraan Banyaknya Rongsok
            </p>
            <p className="mt-0.5 text-xs text-ink/60">
              Membantu menghitung estimasi hasil &amp; memilih armada kurir yang pas.
            </p>
            <div className="mt-2.5 flex flex-col gap-2">
              {SKALA_VOLUME.map((skala) => {
                const aktif = skalaVolume === skala.id;
                return (
                  <button
                    key={skala.id}
                    type="button"
                    aria-pressed={aktif}
                    onClick={() => setSkalaVolume(skala.id)}
                    className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-left ring-1 transition ${
                      aktif
                        ? "bg-mint-soft ring-2 ring-forest"
                        : "bg-white ring-ink/10 hover:ring-ink/25"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-ink">{skala.label}</p>
                      <p className="text-[11px] text-ink/60">{skala.deskripsi}</p>
                    </div>
                    <span
                      className={`grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                        aktif
                          ? "bg-forest text-white"
                          : "border border-ink/25 text-transparent"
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
            disabled={materialDipilih.length === 0}
            onClick={() => setLangkah("estimasi")}
            className="w-full rounded-xl bg-forest py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-forest-dark disabled:cursor-not-allowed disabled:opacity-45"
          >
            Lanjut Isi Patokan Lokasi ({materialDipilih.length} material)
          </button>
        </div>
      )}

      {langkah === "estimasi" && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-forest">Langkah 2 dari 2</p>
              <h2 className="text-lg font-bold">Estimasi &amp; Lokasi Tanpa GPS</h2>
            </div>
            <button
              type="button"
              onClick={() => setLangkah("pilih-material")}
              className="rounded-full border border-ink/15 bg-white px-3 py-1 text-xs font-medium"
            >
              Ubah Material
            </button>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
            {pratinjauFoto && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={pratinjauFoto}
                alt="Foto rongsok yang akan dikirim"
                className="mb-3 h-36 w-full rounded-xl object-cover ring-1 ring-ink/10"
              />
            )}
            <div className="flex flex-wrap gap-1.5">
              {materialDipilih.map((id) => {
                const mat = daftarMaterial.find((m) => m.id === id);
                if (!mat) return null;
                return (
                  <span
                    key={id}
                    className="rounded-full bg-mint-soft px-2.5 py-1 text-xs font-semibold text-forest"
                  >
                    ✓ {mat.nama}
                  </span>
                );
              })}
              <span className="rounded-full bg-amber-soft px-2.5 py-1 text-xs font-semibold text-amber-950">
                {SKALA_VOLUME.find((s) => s.id === skalaVolume)?.label}
              </span>
            </div>

            {estimasi && (
              <div className="mt-3 rounded-xl bg-mint-soft p-3.5 ring-1 ring-forest/20">
                <p className="text-[11px] font-bold tracking-wide text-forest uppercase">
                  Perkiraan Pendapatan Tunai
                </p>
                <p className="mt-0.5 text-xl font-extrabold text-forest-dark">
                  {rupiah(estimasi.min)} – {rupiah(estimasi.max)}
                </p>
                <p className="mt-1 text-[11px] text-ink/65">
                  Nominal akhir dihitung transparan dari berat timbangan riil di depan
                  rumah.
                </p>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-ink/60 uppercase">
                  Zona &amp; Patokan Jemput (Tanpa GPS)
                </p>
                <p className="text-[11px] text-forest">
                  {zonaDipilih.nama} (~{zonaDipilih.jarakReferensiKm} km dari lapak)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setUbahDataLokasi((v) => !v)}
                className="rounded-full bg-mint-soft px-3 py-1 text-xs font-bold text-forest"
              >
                {ubahDataLokasi ? "Selesai Isi" : "Ubah Data"}
              </button>
            </div>

            {ubahDataLokasi ? (
              <div className="mt-3 flex flex-col gap-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-xs font-medium text-ink/75">
                    Nama Warga
                    <input
                      type="text"
                      value={namaWarga}
                      onChange={(e) => setNamaWarga(e.target.value)}
                      placeholder="Nama penerima"
                      className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-xs focus:border-forest focus:outline-none"
                    />
                  </label>
                  <label className="text-xs font-medium text-ink/75">
                    No. HP / WhatsApp
                    <input
                      type="tel"
                      value={teleponWarga}
                      onChange={(e) => setTeleponWarga(e.target.value)}
                      placeholder="0812-xxxx-xxxx"
                      className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-xs focus:border-forest focus:outline-none"
                    />
                  </label>
                </div>

                <label className="text-xs font-medium text-ink/75">
                  Zona Wilayah (Penentu Urutan Smart Queue)
                  <select
                    value={zonaId}
                    onChange={(e) => setZonaId(e.target.value as ZonaId)}
                    className="mt-1 w-full rounded-xl border border-ink/20 bg-white px-3 py-2 text-xs focus:border-forest focus:outline-none"
                  >
                    {ZONA_PATOKAN.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.nama} (~{z.jarakReferensiKm} km) — {z.koridor}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="text-xs font-medium text-ink/75">
                  Alamat Lengkap
                  <input
                    type="text"
                    value={alamat}
                    onChange={(e) => setAlamat(e.target.value)}
                    placeholder="Contoh: Jl. Melati No. 4, RT 02/RW 04"
                    className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-xs focus:border-forest focus:outline-none"
                  />
                </label>

                <label className="text-xs font-medium text-ink/75">
                  Patokan Fisik Rumah (Pengganti Titik GPS)
                  <input
                    type="text"
                    value={patokan}
                    onChange={(e) => setPatokan(e.target.value)}
                    placeholder="Contoh: Pagar hijau depan pos ronda / pohon mangga"
                    className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-xs focus:border-forest focus:outline-none"
                  />
                </label>

                <label className="text-xs font-medium text-ink/75">
                  Waktu Ada di Rumah
                  <select
                    value={waktuJemput}
                    onChange={(e) => setWaktuJemput(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-ink/20 bg-white px-3 py-2 text-xs focus:border-forest focus:outline-none"
                  >
                    {PILIHAN_WAKTU.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            ) : (
              <div className="mt-2.5 rounded-xl bg-mint p-3 text-xs">
                <p className="font-bold text-ink">
                  {namaWarga} · <span className="font-normal">{teleponWarga}</span>
                </p>
                <p className="mt-1 font-semibold text-ink/85">{alamat}</p>
                <p className="mt-0.5 text-ink/70">Patokan: {patokan}</p>
                <p className="mt-1 text-[11px] font-medium text-forest">
                  Waktu jemput: {waktuJemput}
                </p>
              </div>
            )}
          </div>

          {galatForm && (
            <p className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700 ring-1 ring-red-200">
              {galatForm}
            </p>
          )}

          <button
            type="button"
            onClick={handleKirim}
            className="w-full rounded-xl bg-forest py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-forest-dark"
          >
            Kirim Permintaan Jemput ke Rumah
          </button>
        </div>
      )}

      {langkah === "antrean" && pesananAktif && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-forest">Pantau Penjemputan</p>
              <h2 className="text-lg font-bold">Status &amp; Antrean Rumah Anda</h2>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-full border border-ink/15 bg-white px-3 py-1 text-xs font-medium"
            >
              Ke Beranda
            </button>
          </div>

          {pesananAktif.status === "ditolak" || pesananAktif.status === "kendala" ? (
            <div className="rounded-2xl bg-red-50 p-4 text-xs text-red-900 shadow-sm ring-1 ring-red-200">
              <p className="text-sm font-extrabold text-red-700">
                {pesananAktif.status === "ditolak"
                  ? "Permintaan Belum Dapat Dijemput"
                  : "Kendala Kunjungan di Lokasi"}
              </p>
              <p className="mt-1 leading-relaxed">
                <strong>Catatan Lapak/Kurir:</strong>{" "}
                {pesananAktif.status === "ditolak"
                  ? (pesananAktif.alasanPenolakan ??
                    "Mohon periksa kembali keterpilahan sampah dan foto.")
                  : (pesananAktif.catatanKendala ??
                    "Kurir sudah tiba di lokasi namun penjemputan tertunda.")}
              </p>
              <button
                type="button"
                onClick={() => perbaikiDanAjukanUlang(pesananAktif)}
                className="mt-3 w-full rounded-xl bg-red-600 py-2.5 text-xs font-bold text-white transition hover:bg-red-700"
              >
                Perbaiki Data &amp; Ajukan Ulang
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-white p-3 text-center text-xs shadow-sm ring-1 ring-ink/5">
              <div className="rounded-xl bg-forest px-2 py-2 font-semibold text-white">
                1. Diajukan
              </div>
              <div
                className={`rounded-xl px-2 py-2 font-semibold ${
                  pesananAktif.status === "ditugaskan" ||
                  pesananAktif.status === "dijemput" ||
                  pesananAktif.status === "selesai"
                    ? "bg-forest text-white"
                    : "bg-mint text-ink/60"
                }`}
              >
                2. Rute Jemput
              </div>
              <div
                className={`rounded-xl px-2 py-2 font-semibold ${
                  pesananAktif.status === "selesai"
                    ? "bg-forest text-white"
                    : "bg-mint text-ink/60"
                }`}
              >
                3. Dibayar
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-ink/60">Kode Tiket Setoran</p>
                <p className="text-xl font-extrabold text-ink">
                  {pesananAktif.nomorAntrean}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  pesananAktif.status === "ditolak" ||
                  pesananAktif.status === "kendala"
                    ? "bg-red-100 text-red-700"
                    : "bg-mint-soft text-forest"
                }`}
              >
                {pesananAktif.status === "baru" && "Menunggu Validasi Foto"}
                {pesananAktif.status === "ditugaskan" && "Terjadwal di Smart Queue"}
                {pesananAktif.status === "dijemput" && "Kurir Menuju Rumah Anda"}
                {pesananAktif.status === "selesai" && "Selesai Dibayar Tunai"}
                {pesananAktif.status === "ditolak" && "Ditolak"}
                {pesananAktif.status === "kendala" && "Tertunda di Lokasi"}
              </span>
            </div>

            {posisiAntrean && (
              <div className="mt-3 rounded-xl bg-mint-soft p-3 text-xs ring-1 ring-forest/20">
                <p className="font-extrabold text-forest-dark">
                  Urutan Jemput ke-{posisiAntrean.urutan} dari{" "}
                  {posisiAntrean.totalRute} Rumah
                </p>
                <p className="mt-0.5 text-ink/75">
                  Kurir: <strong>{posisiAntrean.pekerja.nama}</strong> (
                  {posisiAntrean.pekerja.armada}) · {posisiAntrean.pekerja.telepon}
                </p>
                <p className="mt-1 text-[11px] text-ink/65">
                  {posisiAntrean.kloter === "aktif"
                    ? "Masuk kloter keberangkatan aktif (diurutkan otomatis dari titik terjauh menuju lapak)."
                    : "Masuk kloter keberangkatan berikutnya setelah kurir menyelesaikan sapuan rute saat ini."}
                </p>
              </div>
            )}

            {pesananAktif.status === "baru" && (
              <div className="mt-3 rounded-xl bg-mint p-3 text-xs text-ink/75">
                <p>
                  Admin Lapak sedang memeriksa foto sampah dan patokan lokasi Anda (
                  <strong>{pesananAktif.jarakKm} km</strong> dari lapak) sebelum
                  menempatkannya ke antrean kurir.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onBatalkanPengajuan(pesananAktif.id);
                    setLangkah("beranda");
                  }}
                  className="mt-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-[11px] font-bold text-red-700 transition hover:bg-red-100"
                >
                  Batalkan Pengajuan Ini
                </button>
              </div>
            )}

            {pesananAktif.status === "selesai" && pesananAktif.totalBayar ? (
              <div className="mt-3 rounded-xl bg-mint-soft p-3.5 text-xs ring-1 ring-forest/20">
                <p className="text-[11px] font-bold tracking-wide text-forest uppercase">
                  Struk Digital Pembayaran Tunai
                </p>
                <div className="mt-2 flex flex-col gap-1.5 border-y border-forest/15 py-2">
                  {pesananAktif.beratRiil &&
                  Object.keys(pesananAktif.beratRiil).length > 0 ? (
                    Object.entries(pesananAktif.beratRiil).map(([matId, jml]) => {
                      if (!jml || jml <= 0) return null;
                      const mat = daftarMaterial.find((m) => m.id === matId);
                      if (!mat) return null;
                      return (
                        <div
                          key={matId}
                          className="flex items-center justify-between text-ink/85"
                        >
                          <span>
                            {mat.nama} ({jml} {mat.satuan} × {rupiah(mat.harga)})
                          </span>
                          <strong>{rupiah(Math.round(jml * mat.harga))}</strong>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-ink/75">
                      Total muatan:{" "}
                      {formatRingkasanMuatan(
                        pesananAktif.totalBeratKg,
                        pesananAktif.totalVolumeLiter,
                        pesananAktif.totalBerat
                      )}
                    </p>
                  )}
                </div>
                <div className="mt-2 flex items-center justify-between text-sm font-extrabold text-forest-dark">
                  <span>
                    Total Tunai Diterima (
                    {formatRingkasanMuatan(
                      pesananAktif.totalBeratKg,
                      pesananAktif.totalVolumeLiter,
                      pesananAktif.totalBerat
                    )}
                    )
                  </span>
                  <span>{rupiah(pesananAktif.totalBayar)}</span>
                </div>
              </div>
            ) : null}

            <div className="mt-3 border-t border-ink/10 pt-3 text-xs text-ink/70">
              <p className="font-semibold text-ink">{pesananAktif.alamat}</p>
              <p className="mt-0.5">Patokan: {pesananAktif.patokan}</p>
              {pesananAktif.waktuJemput && (
                <p className="mt-0.5 text-[11px] text-forest">
                  Jadwal di rumah: {pesananAktif.waktuJemput}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-amber-soft p-4 text-xs text-amber-950 ring-1 ring-amber-200">
            <p className="font-bold">Mengapa Urutan Antrean Bisa Menyesuaikan?</p>
            <p className="mt-1 leading-relaxed">
              Cyclo mengurutkan kurir dari <strong>titik terjauh ke terdekat</strong>{" "}
              menuju lapak tanpa GPS <em>live</em> agar hemat baterai dan muatan
              rongsok tidak dibawa memutar jauh.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="w-full rounded-xl border border-forest/30 bg-white py-3 text-xs font-bold text-forest transition hover:bg-mint-soft"
          >
            Ajukan Setoran Rongsok Baru
          </button>
        </div>
      )}
    </div>
  );
}
