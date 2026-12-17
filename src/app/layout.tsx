import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ruangin — 2D Floor Plan to 3D Walkthrough",
  description:
    "Ubah gambar denah bangunan 2D menjadi ruang 3D interaktif yang bisa dijelajahi langsung di browser.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#F8FAFC] text-[#1E293B] antialiased">
        {children}
      </body>
    </html>
  );
}

