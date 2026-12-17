import type { Opening, WallSegment } from "../../types/geometry.ts";

export interface WallMetrics {
  startX: number;
  startZ: number;
  endX: number;
  endZ: number;
  dx: number;
  dz: number;
  length: number;
  angle: number;
}

export interface OpeningSpan {
  start: number;
  end: number;
  opening: Opening;
}

export function toWallMetrics(
  wall: WallSegment,
  pixelsPerMeter: number
): WallMetrics {
  const startX = wall.start.x / pixelsPerMeter;
  const startZ = wall.start.y / pixelsPerMeter;
  const endX = wall.end.x / pixelsPerMeter;
  const endZ = wall.end.y / pixelsPerMeter;
  const dx = endX - startX;
  const dz = endZ - startZ;
  const length = Math.hypot(dx, dz);
  return {
    startX,
    startZ,
    endX,
    endZ,
    dx,
    dz,
    length,
    angle: Math.atan2(dz, dx),
  };
}

export function splitWallIntervals(
  wallLength: number,
  openings: Opening[],
  pixelsPerMeter: number
): {
  solidIntervals: [number, number][];
  openingSpans: OpeningSpan[];
} {
  const spans: OpeningSpan[] = openings
    .map((opening) => {
      const start = Math.max(0, opening.offset / pixelsPerMeter);
      const end = Math.min(wallLength, start + opening.width);
      return { start, end, opening };
    })
    .filter((s) => s.end - s.start > 0.01)
    .sort((a, b) => a.start - b.start);

  const solidIntervals: [number, number][] = [];
  let cursor = 0;

  for (const span of spans) {
    if (span.start > cursor + 0.01) {
      solidIntervals.push([cursor, span.start]);
    }
    cursor = Math.max(cursor, span.end);
  }
  if (wallLength > cursor + 0.01) {
    solidIntervals.push([cursor, wallLength]);
  }

  return { solidIntervals, openingSpans: spans };
}

