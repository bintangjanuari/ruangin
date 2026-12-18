import type { FloorPlanGeometry } from "@/types/geometry";

export interface CameraPose {
  x: number;
  z: number;
  yaw: number;
}

export interface Minimap2DProps {
  geometry: FloorPlanGeometry;
  roomLabel?: string;
  cameraPose?: CameraPose | null;
}

export function Minimap2D({
  geometry,
  roomLabel = "Ruang Utama",
  cameraPose = null,
}: Minimap2DProps) {
  const { walls, scale } = geometry;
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

  const cx = cameraPose
    ? cameraPose.x * scale.pixelsPerMeter
    : (minX + maxX) / 2;
  const cy = cameraPose
    ? cameraPose.z * scale.pixelsPerMeter
    : (minY + maxY) / 2;

  const yaw = cameraPose?.yaw ?? 0;
  // Camera forward in Three.js is (-sin(yaw), -cos(yaw)) in (x, z)
  const dirX = -Math.sin(yaw);
  const dirY = -Math.cos(yaw);
  const perpX = -dirY;
  const perpY = dirX;
  const coneLen = Math.max(24, vbW * 0.14);
  const coneHalfW = coneLen * 0.55;
  const tipX = cx + dirX * coneLen;
  const tipY = cy + dirY * coneLen;
  const conePoints = `${cx},${cy} ${tipX + perpX * coneHalfW},${tipY + perpY * coneHalfW} ${tipX - perpX * coneHalfW},${tipY - perpY * coneHalfW}`;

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
          <polygon points={conePoints} fill="#2563EB" fillOpacity={0.22} />
          <circle
            cx={cx}
            cy={cy}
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
