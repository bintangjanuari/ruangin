import type { FloorPlanGeometry, Opening } from "../../types/geometry.ts";
import { splitWallIntervals, toWallMetrics } from "./wall-intervals.ts";

export interface WallMeshBox {
  id: string;
  position: [number, number, number];
  size: [number, number, number];
  rotationY: number;
}

export interface FloorBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  width: number;
  depth: number;
  centerX: number;
  centerZ: number;
}

export interface ExtrudedScene {
  boxes: WallMeshBox[];
  floorBounds: FloorBounds;
  wallHeight: number;
}

function makeSubBox(
  id: string,
  startDist: number,
  endDist: number,
  bottomY: number,
  topY: number,
  thickness: number,
  m: ReturnType<typeof toWallMetrics>
): WallMeshBox | null {
  const segLen = endDist - startDist;
  const segHeight = topY - bottomY;
  if (segLen <= 0.01 || segHeight <= 0.01 || m.length <= 0.01) return null;

  const midDist = (startDist + endDist) / 2;
  const t = midDist / m.length;
  return {
    id,
    position: [
      m.startX + m.dx * t,
      bottomY + segHeight / 2,
      m.startZ + m.dz * t,
    ],
    size: [segLen, segHeight, thickness],
    // In Three.js right-handed coords, +X rotated by -angle around Y aligns with (dx, dz)
    rotationY: -m.angle,
  };
}

export function buildExtrudedScene(geometry: FloorPlanGeometry): ExtrudedScene {
  const { pixelsPerMeter } = geometry.scale;
  const wallHeight = geometry.wallHeight;
  const boxes: WallMeshBox[] = [];

  const openingsByWall = new Map<string, Opening[]>();
  for (const opening of geometry.openings) {
    const list = openingsByWall.get(opening.wallId) ?? [];
    list.push(opening);
    openingsByWall.set(opening.wallId, list);
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  for (const wall of geometry.walls) {
    const m = toWallMetrics(wall, pixelsPerMeter);
    minX = Math.min(minX, m.startX, m.endX);
    maxX = Math.max(maxX, m.startX, m.endX);
    minZ = Math.min(minZ, m.startZ, m.endZ);
    maxZ = Math.max(maxZ, m.startZ, m.endZ);

    if (m.length <= 0.01) continue;

    const wallOpenings = openingsByWall.get(wall.id) ?? [];
    const { solidIntervals, openingSpans } = splitWallIntervals(
      m.length,
      wallOpenings,
      pixelsPerMeter
    );

    solidIntervals.forEach(([s, e], idx) => {
      const box = makeSubBox(
        `${wall.id}-solid-${idx}`,
        s,
        e,
        0,
        wallHeight,
        wall.thickness,
        m
      );
      if (box) boxes.push(box);
    });

    for (const span of openingSpans) {
      const { opening } = span;
      const sillTop = Math.min(opening.sillHeight, wallHeight);
      const openingTop = Math.min(sillTop + opening.height, wallHeight);

      if (sillTop > 0.01) {
        const sillBox = makeSubBox(
          `${wall.id}-${opening.id}-sill`,
          span.start,
          span.end,
          0,
          sillTop,
          wall.thickness,
          m
        );
        if (sillBox) boxes.push(sillBox);
      }

      if (wallHeight - openingTop > 0.01) {
        const headerBox = makeSubBox(
          `${wall.id}-${opening.id}-header`,
          span.start,
          span.end,
          openingTop,
          wallHeight,
          wall.thickness,
          m
        );
        if (headerBox) boxes.push(headerBox);
      }
    }
  }

  const hasWalls = Number.isFinite(minX);
  const floorBounds: FloorBounds = hasWalls
    ? {
      minX,
      maxX,
      minZ,
      maxZ,
      width: Math.max(maxX - minX, 1),
      depth: Math.max(maxZ - minZ, 1),
      centerX: (minX + maxX) / 2,
      centerZ: (minZ + maxZ) / 2,
    }
    : {
      minX: 0,
      maxX: 10,
      minZ: 0,
      maxZ: 10,
      width: 10,
      depth: 10,
      centerX: 5,
      centerZ: 5,
    };

  return { boxes, floorBounds, wallHeight };
}

