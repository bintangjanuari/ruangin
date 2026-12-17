import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/Badge";

export interface ProjectCardProps {
  title: string;
  meta: string;
  statusLabel: string;
  statusTone?: BadgeTone;
  thumbnailUrl?: string | null;
  thumbnailAlt: string;
  editHref: string;
  view3dHref: string;
  shareHref: string;
}

const CARD_BTN_SECONDARY =
  "inline-flex items-center justify-center min-h-[40px] px-4 rounded-full bg-canvas text-ink border border-hairline-soft text-sm font-semibold hover:border-ink transition-colors duration-150 ease-out";

export function ProjectCard({
  title,
  meta,
  statusLabel,
  statusTone = "default",
  thumbnailUrl,
  thumbnailAlt,
  editHref,
  view3dHref,
  shareHref,
}: ProjectCardProps) {
  return (
    <article className="bg-canvas border border-hairline-soft rounded-md overflow-hidden flex flex-col justify-between h-full">
      <div>
        <div className="aspect-video bg-surface-cool border-b border-hairline-soft overflow-hidden relative flex items-center justify-center">
          {thumbnailUrl ? (
            <img
              src={thumbnailUrl}
              alt={thumbnailAlt}
              width={640}
              height={360}
              className="w-full h-full object-cover"
            />
          ) : (
            <LayoutGrid
              className="w-8 h-8 text-slate-soft"
              aria-hidden="true"
            />
          )}
          <Badge
            label={statusLabel}
            tone={statusTone}
            className="absolute top-3 right-3"
          />
        </div>

        <div className="p-6 flex flex-col gap-1">
          <h2 className="text-2xl leading-[1.15] tracking-[-0.3px] font-normal text-ink">
            {title}
          </h2>
          <p className="text-[13px] leading-[1.3] tracking-[-0.26px] text-slate tabular-nums">
            {meta}
          </p>
        </div>
      </div>

      <footer className="px-6 pb-6 pt-3 border-t border-hairline-soft flex flex-wrap items-center gap-2">
        <Link
          href={editHref}
          className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-full bg-primary text-on-primary text-sm font-semibold hover:bg-ink-soft transition-colors duration-150 ease-out"
        >
          Edit 2D
        </Link>
        <Link href={view3dHref} className={CARD_BTN_SECONDARY}>
          3D View
        </Link>
        <Link href={shareHref} className={`${CARD_BTN_SECONDARY} ml-auto`}>
          Share
        </Link>
      </footer>
    </article>
  );
}

