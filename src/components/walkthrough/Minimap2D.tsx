import type { FloorPlanGeometry } from "@/types/geometry";

export interface Minimap2DProps {
  geometry: FloorPlanGeometry;
  roomLabel?: string;
}

export function Minimap2D({
  geometry,
  roomLabel = "Ruang Utama",
}: Minimap2DProps) {
  const { walls } = geometry;
  const points = walls.flatMap((w) => [w.start, w.end]);
  const minX = points.length ? Math.min(...points.map((p) => p.x)) : 0;
  const minY = points.length ? Math.min(...points.map((p) => p.y)) : 0;
  const maxX = points.length ? Math.max(...points.map((p) => p.x)) : 200;
  const maxY = points.length ? Math.max(...points.map((p) => p.y)) : 120;
  const pad = 24;
  const vbX = minX - pad;
  const vbY = minY - pad;
  const vbW = Math.max(120, maxX - minX + pad * 2);
  const vbH = Math.max(80, maxY - minY + pad * 2);
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;

  return (
    <div className="w-[180px] bg-canvas/95 text-ink border border-hairline-soft rounded-md p-2 flex flex-col gap-1">
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] leading-[1.3] tracking-[0.2px] font-medium uppercase text-slate">
          MINIMAP 2D
        </span>
        <span className="text-[13px] leading-[1.3] text-ink truncate max-w-[84px]">
          {roomLabel}
        </span>
      </div>

      <div className="relative aspect-video bg-canvas-warm border border-hairline-soft rounded-xs overflow-hidden">
        <svg
          viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
          className="w-full h-full"
          aria-label="Posisi kamera di denah 2D"
        >
          {walls.map((w) => (
            <line
              key={w.id}
              x1={w.start.x}
              y1={w.start.y}
              x2={w.end.x}
              y2={w.end.y}
              stroke="#111111"
              strokeWidth={Math.max(2, vbW * 0.015)}
              strokeLinecap="square"
            />
          ))}
          <circle
            cx={centerX}
            cy={centerY}
            r={Math.max(4, vbW * 0.025)}
            fill="#000000"
            stroke="#FFFFFF"
            strokeWidth={Math.max(1.5, vbW * 0.01)}
          />
        </svg>
      </div>
    </div>
  );
}

