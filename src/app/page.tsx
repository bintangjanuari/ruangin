import Link from "next/link";
import { Box } from "lucide-react";
import { SiteHeader, type NavItem } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";

const LANDING_NAV_LINKS: readonly NavItem[] = [
  { label: "Cara Kerja", href: "#cara-kerja" },
  { label: "Fitur", href: "#fitur" },
  { label: "Contoh Denah", href: "#contoh-denah" },
];

const FOOTER_NAV_LINKS: readonly NavItem[] = [
  ...LANDING_NAV_LINKS,
  { label: "Masuk", href: "/login" },
];

interface WorkflowStep {
  eyebrow: string;
  title: string;
  description: string;
}

const WORKFLOW_STEPS: readonly WorkflowStep[] = [
  {
    eyebrow: "01. AUTO-DETECT WALLS",
    title: "Deteksi Dinding Otomatis",
    description:
      "Unggah berkas denah PNG atau JPG Anda. Ruangin mengenali garis dinding, bukaan pintu, dan jendela dalam hitungan detik.",
  },
  {
    eyebrow: "02. EDIT PRESISI 2D",
    title: "Kalibrasi & Ubah Ukuran",
    description:
      "Sesuaikan titik sudut dinding, kalibrasi skala piksel ke meter, atur tinggi plafon, dan rapikan posisi pintu secara langsung.",
  },
  {
    eyebrow: "03. JELAJAH 3D VIA LINK",
    title: "Bagikan Tur ke Klien",
    description:
      "Kirim satu tautan publik agar klien dapat berjalan di dalam ruang 3D langsung dari browser tanpa menginstal aplikasi tambahan.",
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader
        brandHref="/"
        navLinks={LANDING_NAV_LINKS}
        actions={
          <>
            <Link
              href="/login"
              className="inline-flex items-center min-h-[44px] px-2 text-sm font-semibold leading-[1.43] text-ink hover:underline"
            >
              Masuk
            </Link>
            <ButtonLink href="/demo" variant="primary">
              Coba Demo
            </ButtonLink>
          </>
        }
      />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-8">
            <div className="lg:col-span-7">
              <SectionHeader
                as="h1"
                eyebrow="ARSITEKTUR • DENAH 2D KE 3D"
                title="Ubah Denah 2D Jadi Ruang 3D Interaktif"
              />
            </div>

            <div className="lg:col-span-5 flex flex-col gap-6">
              <p className="text-lg sm:text-xl leading-[1.35] text-graphite text-pretty">
                Arsitek dapat mengunggah gambar denah lantai, mendeteksi dinding
                secara otomatis, dan membagikan tautan tur 3D langsung kepada
                klien.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <ButtonLink href="/demo" variant="primary">
                  Coba Demo
                </ButtonLink>
                <ButtonLink href="/dashboard" variant="secondary">
                  Buat Proyek
                </ButtonLink>
              </div>
            </div>
          </div>

          {/* Wide 2D-to-3D Hero Preview */}
          <div
            id="contoh-denah"
            className="relative w-full bg-scrim rounded-2xl overflow-hidden"
          >
            <div className="w-full aspect-video">
              <img
                src="/images/hero-2d-to-3d.jpg"
                alt="Transformasi denah lantai 2D menjadi interior ruang 3D interaktif"
                width={1280}
                height={720}
                fetchPriority="high"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:absolute sm:inset-x-0 sm:bottom-0 p-4 sm:p-6 bg-scrim/90 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <span className="text-[11px] leading-[1.3] tracking-[0.2px] font-medium uppercase px-3 py-1 rounded-full bg-canvas text-ink shrink-0">
                  2D Denah → 3D Ruang
                </span>
                <p className="text-[13px] leading-[1.3] tracking-[-0.26px] text-on-primary">
                  Rumah Minimalis Tipe 45 • 18 dinding terdeteksi • Tinggi
                  dinding 2.8 m
                </p>
              </div>
              <ButtonLink href="/demo" variant="on-dark">
                <Box className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>Jelajah 3D</span>
              </ButtonLink>
            </div>
          </div>
        </section>

        {/* Features Section (3 Columns) */}
        <section
          id="fitur"
          className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-12 sm:py-16 border-t border-hairline-soft"
        >
          <div id="cara-kerja" className="mb-8 max-w-2xl">
            <SectionHeader
              as="h2"
              eyebrow="ALUR KERJA PRESISI"
              title="Dari gambar denah ke ruang nyata dalam tiga langkah"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border-t border-hairline-soft">
            {WORKFLOW_STEPS.map((step, index) => {
              const colBorderClass =
                index === 0
                  ? "md:pr-6 md:border-r border-hairline-soft"
                  : index === 1
                    ? "md:px-6 md:border-r border-hairline-soft"
                    : "md:pl-6";

              return (
                <article
                  key={step.eyebrow}
                  className={`py-6 ${colBorderClass} flex flex-col gap-3 border-b md:border-b-0 border-hairline-soft last:border-b-0`}
                >
                  <p className="text-sm leading-[1.43] tracking-[0.35px] font-medium uppercase text-slate">
                    {step.eyebrow}
                  </p>
                  <h3 className="text-2xl leading-[1.15] tracking-[-0.3px] font-normal text-ink">
                    {step.title}
                  </h3>
                  <p className="text-base leading-normal text-graphite text-pretty">
                    {step.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <SiteFooter
        brandHref="/"
        copyright="© 2026 Ruangin. Studio Denah 2D ke 3D."
        navLinks={FOOTER_NAV_LINKS}
      />
    </>
  );
}
