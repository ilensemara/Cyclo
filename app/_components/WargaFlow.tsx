"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  MATERIAL,
  type MaterialId,
  type Pesanan,
  hitungPerkiraanPendapatan,
  rupiah,
  validasiFoto,
  validasiPengajuan,
} from "@/lib/cyclo";

type LangkahWarga = "beranda" | "memindai" | "pilih-material" | "estimasi" | "antrean";

type Props = {
  pesananAktif: Pesanan | null;
  onKirimPengajuan: (data: {
    materialIds: MaterialId[];
    alamat: string;
    patokan: string;
    namaFoto: string | null;
  }) => void;
  onBuatBaru: () => void;
};

export function WargaFlow({ pesananAktif, onKirimPengajuan, onBuatBaru }: Props) {
  const [langkah, setLangkah] = useState<LangkahWarga>(
    pesananAktif ? "antrean" : "beranda"
  );
  const [materialDipilih, setMaterialDipilih] = useState<MaterialId[]>([
    "botol-plastik",
    "kaleng",
  ]);
  const [alamat, setAlamat] = useState("Jl. Melati No. 4, RT 02/RW 04");
  const [patokan, setPatokan] = useState("Depan gapura Jl Melati, samping pos ronda");
  const [ubahAlamat, setUbahAlamat] = useState(false);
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
    }, 900);
    return () => clearTimeout(timer);
  }, [langkah]);

  const estimasi = useMemo(() => {
    if (materialDipilih.length === 0) return null;
    return hitungPerkiraanPendapatan(materialDipilih);
  }, [materialDipilih]);

  function prosesFileFoto(file: File | undefined) {
    if (!file) return;
    const error = validasiFoto(file);
    if (error) {
      setGalatFoto(error);
      return;
    }
    setGalatFoto(null);
    setNamaFoto(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPratinjauFoto(reader.result);
      }
      setLangkah("memindai");
    };
    reader.readAsDataURL(file);
  }

  function pakaiFotoContoh() {
    setGalatFoto(null);
    setNamaFoto("foto-rongsok-terpilah.jpg");
    setPratinjauFoto(null);
    setLangkah("memindai");
  }

  function toggleMaterial(id: MaterialId) {
    setMaterialDipilih((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleKirim() {
    const error = validasiPengajuan(alamat, patokan, materialDipilih);
    if (error) {
      setGalatForm(error);
      return;
    }
    setGalatForm(null);
    onKirimPengajuan({
      materialIds: materialDipilih,
      alamat: alamat.trim(),
      patokan: patokan.trim(),
      namaFoto,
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

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 pb-8">
      {langkah === "beranda" && (
        <>
          <div className="rounded-2xl bg-forest p-5 text-white shadow-sm">
            <p className="text-xs text-emerald-100">Rongsokin · Area Penjemputan Aktif</p>
            <h1 className="mt-1 text-xl font-bold">Selamat Siang, Halo Ibu Rina</h1>
            <p className="mt-1 text-xs text-emerald-100/90">
              Foto rongsok terpilah di rumah, cek perkiraan hasil, lalu tunggu kurir menjemput.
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
                Foto Sampah Ibu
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
              <h2 className="text-sm font-bold">Panduan Foto Sampah</h2>
              <span className="text-[11px] font-medium text-forest">Agar estimasi akurat</span>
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
                  Botol plastik, kardus, atau kaleng diletakkan di tempat terang.
                </p>
              </div>
              <div className="rounded-xl bg-red-50 p-3 ring-1 ring-red-200">
                <span className="inline-block rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                  Bukan
                </span>
                <p className="mt-2 text-xs font-semibold text-ink">
                  Gelap atau tercampur
                </p>
                <p className="mt-0.5 text-[11px] text-ink/65">
                  Foto buram, terlalu jauh, atau bercampur sampah basah.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-4 text-xs text-ink/70 shadow-sm ring-1 ring-ink/5">
            Timbangan dilakukan langsung di depan rumah dan langsung dibayar tunai oleh pekerja.
          </div>
        </>
      )}

      {langkah === "memindai" && (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-ink/5">
          {pratinjauFoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={pratinjauFoto}
              alt="Foto sampah warga"
              className="h-44 w-full rounded-xl object-cover ring-1 ring-ink/10"
            />
          ) : (
            <div className="flex h-44 w-full flex-col items-center justify-center rounded-xl bg-mint-soft text-forest ring-1 ring-forest/15">
              <span className="text-3xl font-bold">♻</span>
              <span className="mt-1 text-xs font-medium">{namaFoto ?? "Foto Rongsok"}</span>
            </div>
          )}
          <div className="mt-5 size-8 animate-spin rounded-full border-4 border-mint-soft border-t-forest" />
          <h2 className="mt-4 text-base font-bold">Kami sedang melihat foto Ibu...</h2>
          <p className="mt-1 text-xs text-ink/60">Hanya butuh beberapa detik.</p>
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
              <p className="text-xs font-medium text-forest">Warga jadwal jemput</p>
              <h2 className="text-lg font-bold">Pilih yang ada di foto</h2>
            </div>
            <button
              type="button"
              onClick={() => setLangkah("beranda")}
              className="rounded-full border border-ink/15 px-3 py-1 text-xs font-medium"
            >
              Foto Ulang
            </button>
          </div>
          <p className="text-xs text-ink/65">
            Centang jenis material yang sesuai supaya kurir menyiapkan timbangan yang tepat.
          </p>

          <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-ink/5">
            <p className="px-1 pb-2 text-[11px] font-bold tracking-wide text-ink/50 uppercase">
              Daftar Material Tersedia
            </p>
            <div className="flex flex-col gap-2">
              {MATERIAL.map((item) => {
                const aktif = materialDipilih.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={aktif}
                    onClick={() => toggleMaterial(item.id)}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-3 text-left ring-1 transition ${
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
                        aktif ? "bg-forest text-white" : "border border-ink/25 text-transparent"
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
            Selesai ({materialDipilih.length} dipilih)
          </button>
        </div>
      )}

      {langkah === "estimasi" && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-forest">Warga jadwal jemput</p>
              <h2 className="text-lg font-bold">Kami lihat ini di foto Ibu</h2>
            </div>
            <button
              type="button"
              onClick={() => setLangkah("pilih-material")}
              className="rounded-full border border-ink/15 px-3 py-1 text-xs font-medium"
            >
              Ubah Material
            </button>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
            <div className="flex flex-wrap gap-2">
              {materialDipilih.map((id) => {
                const mat = MATERIAL.find((m) => m.id === id);
                if (!mat) return null;
                return (
                  <span
                    key={id}
                    className="rounded-full bg-mint-soft px-3 py-1 text-xs font-semibold text-forest"
                  >
                    ✓ {mat.nama}
                  </span>
                );
              })}
            </div>

            {estimasi && (
              <div className="mt-4 rounded-xl bg-mint-soft p-4 ring-1 ring-forest/20">
                <p className="text-[11px] font-bold tracking-wide text-forest uppercase">
                  Perkiraan Pendapatan Ibu
                </p>
                <p className="mt-1 text-xl font-extrabold text-forest-dark">
                  sekitar {rupiah(estimasi.min)} - {rupiah(estimasi.max)}
                </p>
                <p className="mt-1 text-[11px] text-ink/65">
                  Harga pasti dihitung sesuai berat timbangan riil di depan rumah Ibu.
                </p>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-ink/60 uppercase">Alamat Jemput</p>
              <button
                type="button"
                onClick={() => setUbahAlamat((v) => !v)}
                className="text-xs font-semibold text-forest"
              >
                {ubahAlamat ? "Tutup" : "Ubah"}
              </button>
            </div>

            {ubahAlamat ? (
              <div className="mt-3 flex flex-col gap-2">
                <label className="text-xs font-medium text-ink/75">
                  Alamat Lengkap
                  <input
                    type="text"
                    value={alamat}
                    onChange={(e) => setAlamat(e.target.value)}
                    placeholder="Contoh: Jl. Melati No. 4, RT 02/RW 04"
                    className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm focus:border-forest focus:outline-none"
                  />
                </label>
                <label className="text-xs font-medium text-ink/75">
                  Patokan Lokasi (tanpa GPS live)
                  <input
                    type="text"
                    value={patokan}
                    onChange={(e) => setPatokan(e.target.value)}
                    placeholder="Contoh: Depan gapura, samping pos ronda"
                    className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm focus:border-forest focus:outline-none"
                  />
                </label>
              </div>
            ) : (
              <div className="mt-2">
                <p className="text-sm font-semibold">{alamat}</p>
                <p className="mt-0.5 text-xs text-ink/65">Patokan: {patokan}</p>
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
            Kirim, Jemput ke Rumah
          </button>
        </div>
      )}

      {langkah === "antrean" && pesananAktif && (
        <div className="flex flex-col gap-3">
          <div>
            <p className="text-xs font-medium text-forest">Warga jadwal jemput</p>
            <h2 className="text-lg font-bold">Status Antrean Penjemputan</h2>
          </div>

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
              2. Dijemput
            </div>
            <div
              className={`rounded-xl px-2 py-2 font-semibold ${
                pesananAktif.status === "selesai"
                  ? "bg-forest text-white"
                  : "bg-mint text-ink/60"
              }`}
            >
              3. Selesai
            </div>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-ink/60">Nomor Antrean Jemput</p>
                <p className="text-xl font-extrabold text-ink">{pesananAktif.nomorAntrean}</p>
              </div>
              <span className="rounded-full bg-mint-soft px-3 py-1 text-xs font-bold text-forest">
                {pesananAktif.status === "baru" && "Menunggu Konfirmasi"}
                {pesananAktif.status === "ditugaskan" && "Kurir Ditugaskan"}
                {pesananAktif.status === "dijemput" && "Sedang Menuju Lokasi"}
                {pesananAktif.status === "selesai" && "Selesai Dibayar Tunai"}
                {pesananAktif.status === "ditolak" && "Permintaan Ditolak"}
              </span>
            </div>

            {pesananAktif.status === "selesai" && pesananAktif.totalBayar ? (
              <div className="mt-3 rounded-xl bg-mint-soft p-3 text-xs text-forest-dark">
                Pembayaran tunai diterima sebesar{" "}
                <strong>{rupiah(pesananAktif.totalBayar)}</strong> ({pesananAktif.totalBerat} kg).
              </div>
            ) : (
              <p className="mt-2 text-xs text-ink/70">
                Permintaan Ibu sudah masuk ke sistem. Silakan cek tab{" "}
                <strong>Pemilik Toko</strong> atau <strong>Pekerja / Kurir</strong> untuk melihat
                alur selanjutnya.
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
            <h3 className="text-sm font-bold">Alur Penjemputan</h3>
            <ol className="mt-2 flex flex-col gap-2 text-xs text-ink/80">
              <li>1. Toko mengecek foto Ibu dan menetapkan harga sesuai kondisi.</li>
              <li>2. Pekerja datang ke rumah sesuai urutan rute Smart Queue.</li>
              <li>3. Ditimbang di depan rumah &amp; langsung dibayar tunai.</li>
            </ol>
          </div>

          <div className="rounded-2xl bg-amber-soft p-4 text-xs text-amber-950 ring-1 ring-amber-200">
            <p className="font-bold">Tips Penjemputan Cepat</p>
            <p className="mt-1">
              Letakkan sampah di tempat yang mudah dijangkau agar proses timbang berlangsung cepat.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="w-full rounded-xl border border-forest/30 bg-white py-3 text-xs font-bold text-forest transition hover:bg-mint-soft"
          >
            Ajukan Penjemputan Baru
          </button>
        </div>
      )}
    </div>
  );
}
