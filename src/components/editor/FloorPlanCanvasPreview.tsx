import type { FloorPlanGeometry, WallSegment } from "@/types/geometry";

export interface FloorPlanCanvasPreviewProps {
  geometry: FloorPlanGeometry;
  underlayUrl?: string | null;
  opacity: number;
}

function getWallLengthMeters(
  wall: WallSegment,
  pixelsPerMeter: number
): string {
  const dx = wall.end.x - wall.start.x;
  const dy = wall.end.y - wall.start.y;
  const meters = Math.hypot(dx, dy) / Math.max(1, pixelsPerMeter);
  return `${meters.toFixed(1)} m`;
}

export function FloorPlanCanvasPreview({
  geometry,
  underlayUrl,
  opacity,
}: FloorPlanCanvasPreviewProps) {
  const { walls, openings, scale } = geometry;

  // Compute bounding box so any floor plan fits centered in the 800x450 SVG viewport.
  const points = walls.flatMap((w) => [w.start, w.end]);
  const minX = points.length ? Math.min(...points.map((p) => p.x)) : 0;
  const minY = points.length ? Math.min(...points.map((p) => p.y)) : 0;
  const maxX = points.length ? Math.max(...points.map((p) => p.x)) : 400;
  const maxY = points.length ? Math.max(...points.map((p) => p.y)) : 300;
  const pad = 60;
  const vbX = minX - pad;
  const vbY = minY - pad;
  const vbW = Math.max(200, maxX - minX + pad * 2);
  const vbH = Math.max(150, maxY - minY + pad * 2);

  // Deduplicate corner handles cleanly.
  const cornerMap = new Map<string, { x: number; y: number }>();
  for (const w of walls) {
    cornerMap.set(`${w.start.x},${w.start.y}`, w.start);
    cornerMap.set(`${w.end.x},${w.end.y}`, w.end);
  }
  const corners = Array.from(cornerMap.values());

  return (
    <div className="relative w-full max-w-[780px] aspect-video bg-canvas border border-hairline-soft rounded-md overflow-hidden">
      {underlayUrl ? (
        <img
          src={underlayUrl}
          alt="Latar denah lantai untuk deteksi dinding"
          width={780}
          height={439}
          style={{ opacity: opacity / 100 }}
          className="w-full h-full object-cover transition-opacity duration-150"
        />
      ) : null}

      <svg
        viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
        className="absolute inset-0 w-full h-full"
        aria-label="Overlay vektor dinding denah 2D"
      >
        {walls.map((wall) => {
          const midX = (wall.start.x + wall.end.x) / 2;
          const midY = (wall.start.y + wall.end.y) / 2;
          const label = getWallLengthMeters(wall, scale.pixelsPerMeter);

          return (
            <g key={wall.id}>
              <line
                x1={wall.start.x}
                y1={wall.start.y}
                x2={wall.end.x}
                y2={wall.end.y}
                stroke="#000000"
                strokeWidth={Math.max(4, wall.thickness * 36)}
                strokeLinecap="square"
              />
              <rect
                x={midX - 24}
                y={midY - 10}
                width={48}
                height={20}
                rx={4}
                fill="#FFFFFF"
                stroke="#E2E2E2"
              />
              <text
                x={midX}
                y={midY + 4}
                textAnchor="middle"
                fill="#111111"
                fontSize={10}
                fontWeight={600}
              >
                {label}
              </text>
            </g>
          );
        })}

        {openings.map((opening) => {
          const wall = walls.find((w) => w.id === opening.wallId);
          if (!wall) return null;

          const dx = wall.end.x - wall.start.x;
          const dy = wall.end.y - wall.start.y;
          const len = Math.hypot(dx, dy) || 1;
          const ux = dx / len;
          const uy = dy / len;
          const widthPx = opening.width * scale.pixelsPerMeter;
          const ox = wall.start.x + ux * opening.offset;
          const oy = wall.start.y + uy * opening.offset;
          const ex = ox + ux * widthPx;
          const ey = oy + uy * widthPx;

          return (
            <line
              key={opening.id}
              x1={ox}
              y1={oy}
              x2={ex}
              y2={ey}
              stroke={opening.type === "door" ? "#2563EB" : "#FFFFFF"}
              strokeWidth={6}
            />
          );
        })}

        {corners.map((pt, index) => (
          <rect
            key={`${pt.x}-${pt.y}-${index}`}
            x={pt.x - 5}
            y={pt.y - 5}
            width={10}
            height={10}
            rx={2}
            fill="#FFFFFF"
            stroke="#000000"
            strokeWidth={2}
          />
        ))}
      </svg>
    </div>
  );
}

