"use client";

import Link from "next/link";

type Props = {
  peranLabel: string;
  subjudul: string;
};

export function PortalHeader({ peranLabel, subjudul }: Props) {
  return (
    <header className="px-4 pt-5 pb-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            aria-label="Kembali ke beranda pemilihan portal Cyclo"
            className="grid size-9 shrink-0 place-items-center rounded-xl bg-forest text-sm font-extrabold text-white shadow-sm transition hover:bg-forest-dark"
          >
            C
          </Link>
          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-extrabold leading-tight">Cyclo</p>
              <span className="rounded-full bg-mint-soft px-2 py-0.5 text-[10px] font-bold text-forest ring-1 ring-forest/20">
                {peranLabel}
              </span>
            </div>
            <p className="text-[11px] text-ink/60">{subjudul}</p>
          </div>
        </div>

        <Link
          href="/"
          className="rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-forest shadow-sm ring-1 ring-ink/10 transition hover:bg-mint-soft"
        >
          Semua Portal
        </Link>
      </div>
    </header>
  );
}
