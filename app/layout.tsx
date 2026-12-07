import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cyclo — Jemput Rongsok & Antrean Pintar",
  description:
    "Aplikasi penjemputan rongsok dan sampah terpilah berbasis antrean pintar dari titik terjauh ke terdekat tanpa GPS live.",
};

export const viewport: Viewport = {
  themeColor: "#156d3f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased">{children}</body>
    </html>
  );
}
