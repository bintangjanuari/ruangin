import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ruangin | Ubah Denah 2D Jadi Ruang 3D Interaktif",
  description:
    "Ubah gambar denah bangunan 2D menjadi ruang 3D interaktif yang bisa dijelajahi langsung di browser.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased flex flex-col">
        {children}
      </body>
    </html>
  );
}
