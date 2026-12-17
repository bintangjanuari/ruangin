import type { FloorPlanGeometry, Opening, Point2D } from "../../types/geometry.ts";
import { splitWallIntervals, toWallMetrics } from "./wall-intervals.ts";

export interface CollisionSegment {
  a: Point2D;
  b: Point2D;
  thickness: number;
}

export function buildCollisionSegments(
  geometry: FloorPlanGeometry
): CollisionSegment[] {
  const { pixelsPerMeter } = geometry.scale;
  const doorsByWall = new Map<string, Opening[]>();

  // Only doors create passable floor-level gaps; windows remain solid barriers
  for (const opening of geometry.openings) {
    if (opening.type !== "door") continue;
    const list = doorsByWall.get(opening.wallId) ?? [];
    list.push(opening);
    doorsByWall.set(opening.wallId, list);
  }

  const segments: CollisionSegment[] = [];

  for (const wall of geometry.walls) {
    const m = toWallMetrics(wall, pixelsPerMeter);
    if (m.length <= 0.01) continue;

    const doors = doorsByWall.get(wall.id) ?? [];
    const { solidIntervals } = splitWallIntervals(m.length, doors, pixelsPerMeter);

    for (const [s, e] of solidIntervals) {
      const t0 = s / m.length;
      const t1 = e / m.length;
      segments.push({
        a: { x: m.startX + m.dx * t0, y: m.startZ + m.dz * t0 },
        b: { x: m.startX + m.dx * t1, y: m.startZ + m.dz * t1 },
        thickness: wall.thickness,
      });
    }
  }

  return segments;
}

function closestPointOnSegment(p: Point2D, a: Point2D, b: Point2D): Point2D {
  const abX = b.x - a.x;
  const abY = b.y - a.y;
  const lenSq = abX * abX + abY * abY;
  if (lenSq === 0) return a;
  const t = Math.min(1, Math.max(0, ((p.x - a.x) * abX + (p.y - a.y) * abY) / lenSq));
  return { x: a.x + abX * t, y: a.y + abY * t };
}

export function resolveCameraMovement(
  current: Point2D,
  target: Point2D,
  segments: CollisionSegment[],
  playerRadius = 0.3
): Point2D {
  const totalDx = target.x - current.x;
  const totalDy = target.y - current.y;
  const moveDist = Math.hypot(totalDx, totalDy);
  // Substep every 0.1m so fast frames cannot tunnel through thin walls
  const steps = Math.max(1, Math.ceil(moveDist / 0.1));
  const stepDx = totalDx / steps;
  const stepDy = totalDy / steps;
  let pos = { x: current.x, y: current.y };

  for (let step = 0; step < steps; step++) {
    const prev = pos;
    pos = { x: pos.x + stepDx, y: pos.y + stepDy };

    for (let pass = 0; pass < 2; pass++) {
      for (const seg of segments) {
        const minDist = playerRadius + seg.thickness / 2;
        const closest = closestPointOnSegment(pos, seg.a, seg.b);
        let dx = pos.x - closest.x;
        let dy = pos.y - closest.y;
        const dist = Math.hypot(dx, dy);

        if (dist < minDist) {
          if (dist < 1e-6) {
            dx = prev.x - closest.x;
            dy = prev.y - closest.y;
            const prevDist = Math.hypot(dx, dy) || 1;
            dx /= prevDist;
            dy /= prevDist;
          } else {
            dx /= dist;
            dy /= dist;
          }
          pos = {
            x: closest.x + dx * minDist,
            y: closest.y + dy * minDist,
          };
        }
      }
    }
  }

  return pos;
}

