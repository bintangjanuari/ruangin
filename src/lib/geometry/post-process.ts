import type { Point2D, WallSegment } from "../../types/geometry.ts";

export interface RawDetectedWall {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  thickness?: number;
}

export interface PostProcessOptions {
  canvasWidth: number;
  canvasHeight: number;
  normalized?: boolean;
  snapDistancePx?: number;
  angleToleranceDeg?: number;
  minLengthPx?: number;
  defaultThickness?: number;
}

function distance(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function snapOrthogonal(
  start: Point2D,
  end: Point2D,
  toleranceRad: number
): [Point2D, Point2D] {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  if (dx === 0 && dy === 0) return [start, end];

  const angle = Math.abs(Math.atan2(dy, dx));
  // Near horizontal (0 or PI)
  if (angle <= toleranceRad || Math.abs(angle - Math.PI) <= toleranceRad) {
    const midY = (start.y + end.y) / 2;
    return [
      { x: start.x, y: midY },
      { x: end.x, y: midY },
    ];
  }
  // Near vertical (PI/2)
  if (Math.abs(angle - Math.PI / 2) <= toleranceRad) {
    const midX = (start.x + end.x) / 2;
    return [
      { x: midX, y: start.y },
      { x: midX, y: end.y },
    ];
  }
  return [start, end];
}

function snapVertices(
  segments: { start: Point2D; end: Point2D; thickness: number }[],
  snapDistancePx: number
) {
  const clusters: { sumX: number; sumY: number; count: number; center: Point2D }[] = [];

  const assignCluster = (p: Point2D): number => {
    for (let i = 0; i < clusters.length; i++) {
      if (distance(p, clusters[i].center) <= snapDistancePx) {
        const c = clusters[i];
        c.sumX += p.x;
        c.sumY += p.y;
        c.count += 1;
        c.center = { x: c.sumX / c.count, y: c.sumY / c.count };
        return i;
      }
    }
    clusters.push({ sumX: p.x, sumY: p.y, count: 1, center: { ...p } });
    return clusters.length - 1;
  };

  const indexed = segments.map((seg) => ({
    startIdx: assignCluster(seg.start),
    endIdx: assignCluster(seg.end),
    thickness: seg.thickness,
  }));

  return indexed.map((item) => ({
    start: {
      x: Math.round(clusters[item.startIdx].center.x * 100) / 100,
      y: Math.round(clusters[item.startIdx].center.y * 100) / 100,
    },
    end: {
      x: Math.round(clusters[item.endIdx].center.x * 100) / 100,
      y: Math.round(clusters[item.endIdx].center.y * 100) / 100,
    },
    thickness: item.thickness,
  }));
}

export function normalizeAndSnapWalls(
  rawWalls: RawDetectedWall[],
  options: PostProcessOptions
): WallSegment[] {
  const {
    canvasWidth,
    canvasHeight,
    normalized = true,
    snapDistancePx = 12,
    angleToleranceDeg = 5,
    minLengthPx = 10,
    defaultThickness = 0.15,
  } = options;

  const toleranceRad = (angleToleranceDeg * Math.PI) / 180;
  const scaleX = normalized ? canvasWidth : 1;
  const scaleY = normalized ? canvasHeight : 1;

  const orthoSegments = rawWalls
    .filter(
      (w) =>
        Number.isFinite(w.x1) &&
        Number.isFinite(w.y1) &&
        Number.isFinite(w.x2) &&
        Number.isFinite(w.y2)
    )
    .map((w) => {
      const start: Point2D = {
        x: clamp(w.x1 * scaleX, 0, canvasWidth),
        y: clamp(w.y1 * scaleY, 0, canvasHeight),
      };
      const end: Point2D = {
        x: clamp(w.x2 * scaleX, 0, canvasWidth),
        y: clamp(w.y2 * scaleY, 0, canvasHeight),
      };
      const [s, e] = snapOrthogonal(start, end, toleranceRad);
      return {
        start: s,
        end: e,
        thickness:
          typeof w.thickness === "number" && Number.isFinite(w.thickness) && w.thickness > 0
            ? w.thickness
            : defaultThickness,
      };
    });

  const snapped = snapVertices(orthoSegments, snapDistancePx);

  return snapped
    .filter((seg) => distance(seg.start, seg.end) >= minLengthPx)
    .map((seg, index) => ({
      id: `wall-${index + 1}`,
      start: seg.start,
      end: seg.end,
      thickness: seg.thickness,
    }));
}

