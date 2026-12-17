import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthFormContainer } from "@/components/auth/AuthFormContainer";
import { BrandLogo } from "@/components/ui/BrandLogo";

export const metadata: Metadata = {
  title: "Masuk & Daftar | ruangin",
  description:
    "Masuk atau buat akun Ruangin untuk mengelola proyek denah 2D dan tur 3D.",
};

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-canvas">
      <header className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 h-16 flex items-center">
        <Link
          href="/"
          className="inline-flex items-center gap-2 min-h-[44px] text-sm font-semibold leading-[1.43] text-ink-soft hover:text-ink transition-colors duration-150 ease-out"
        >
          <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
        <div className="w-full max-w-[420px] bg-canvas border border-hairline-soft rounded-2xl p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="sr-only">Masuk atau Daftar Akun Ruangin</h1>
            <BrandLogo href="" tone="dark" size="md" />
            <p className="text-[13px] leading-[1.3] tracking-[-0.26px] text-graphite">
              Studio denah 2D ke ruang 3D untuk arsitek dan klien
            </p>
          </div>

          <AuthFormContainer />
        </div>
      </main>

      <footer className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-6 text-center">
        <p className="text-[13px] leading-[1.3] tracking-[-0.26px] text-graphite">
          ruangin • Akses cepat proyek denah 2D &amp; tur 3D klien
        </p>
      </footer>
    </div>
  );
}

