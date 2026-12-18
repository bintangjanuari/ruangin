import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, Keyboard } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Minimap2D, type CameraPose } from "@/components/walkthrough/Minimap2D";
import type { FloorPlanGeometry } from "@/types/geometry";

export interface WalkthroughHudProps {
  projectTitle: string;
  geometry: FloorPlanGeometry;
  cameraPose?: CameraPose | null;
  backHref?: string;
  backLabel?: string;
  topRightAction?: ReactNode;
}

export function WalkthroughHud({
  projectTitle,
  geometry,
  cameraPose = null,
  backHref,
  backLabel = "Kembali ke Editor 2D",
  topRightAction,
}: WalkthroughHudProps) {
  return (
    <>
      <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20 flex flex-wrap items-center gap-3 max-w-[calc(100%-9rem)]">
        <div className="bg-canvas/95 text-ink border border-hairline-soft rounded-full min-h-[40px] pl-3 pr-4 flex items-center gap-2">
          <BrandLogo href="/" tone="dark" size="sm" />
          <span
            className="h-3.5 w-px bg-hairline-soft mx-1"
            aria-hidden="true"
          />
          <span className="text-[13px] leading-[1.3] text-ink-soft truncate max-w-[160px] sm:max-w-[240px]">
            {projectTitle}
          </span>
        </div>

        {backHref ? (
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-scrim/80 text-on-primary border border-on-primary/25 text-sm font-semibold hover:bg-scrim transition-colors duration-150"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">{backLabel}</span>
          </Link>
        ) : null}
      </div>

      {topRightAction ? (
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20">
          {topRightAction}
        </div>
      ) : null}

      <div className="hidden sm:flex absolute bottom-6 left-6 z-20 bg-scrim/80 text-on-primary border border-on-primary/20 rounded-full px-4 py-2 items-center gap-2 pointer-events-none">
        <Keyboard className="w-4 h-4 text-on-primary" aria-hidden="true" />
        <span className="text-[13px] leading-[1.3] text-on-primary">
          Klik layar untuk lihat sekeliling • WASD / Panah untuk jalan • Esc untuk lepas
        </span>
      </div>

      <div className="hidden sm:block absolute bottom-6 right-6 z-20 pointer-events-none">
        <Minimap2D geometry={geometry} cameraPose={cameraPose} />
      </div>
    </>
  );
}
