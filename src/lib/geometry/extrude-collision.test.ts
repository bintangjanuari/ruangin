import assert from "node:assert/strict";
import test from "node:test";
import type { FloorPlanGeometry } from "../../types/geometry.ts";
import { buildExtrudedScene } from "./extrude.ts";
import {
  buildCollisionSegments,
  resolveCameraMovement,
} from "./collision.ts";

const SAMPLE_PLAN: FloorPlanGeometry = {
  scale: { pixelsPerMeter: 50 },
  wallHeight: 2.8,
  walls: [
    // 6m horizontal wall along z = 2m (x from 0 to 6m)
    { id: "w-door", start: { x: 0, y: 100 }, end: { x: 300, y: 100 }, thickness: 0.2 },
    // 4m horizontal wall along z = 6m with a window
    { id: "w-win", start: { x: 0, y: 300 }, end: { x: 200, y: 300 }, thickness: 0.2 },
  ],
  openings: [
    // Door at x = 2m..3m (offset 100px, width 1m)
    { id: "d1", wallId: "w-door", type: "door", offset: 100, width: 1.0, height: 2.1, sillHeight: 0 },
    // Window at x = 1m..2.5m (offset 50px, width 1.5m)
    { id: "win1", wallId: "w-win", type: "window", offset: 50, width: 1.5, height: 1.2, sillHeight: 0.9 },
  ],
};

test("buildExtrudedScene creates door header and window sill+header boxes", () => {
  const scene = buildExtrudedScene(SAMPLE_PLAN);

  const doorBoxes = scene.boxes.filter((b) => b.id.startsWith("w-door"));
  // 2 solid sides + 1 header (no sill) = 3 boxes
  assert.equal(doorBoxes.length, 3);
  assert.ok(doorBoxes.some((b) => b.id === "w-door-d1-header"));

  const winBoxes = scene.boxes.filter((b) => b.id.startsWith("w-win"));
  // 2 solid sides + 1 sill + 1 header = 4 boxes
  assert.equal(winBoxes.length, 4);
  assert.ok(winBoxes.some((b) => b.id === "w-win-win1-sill"));
  assert.ok(winBoxes.some((b) => b.id === "w-win-win1-header"));

  assert.equal(scene.floorBounds.width, 6);
  assert.equal(scene.floorBounds.depth, 4);
});

test("resolveCameraMovement blocks walls and windows, allows passing through doors", () => {
  const segments = buildCollisionSegments(SAMPLE_PLAN);

  // Try walking straight through solid part of w-door (x = 1m, z: 1.5m -> 2.5m)
  const blocked = resolveCameraMovement({ x: 1, y: 1.5 }, { x: 1, y: 2.5 }, segments, 0.3);
  assert.ok(blocked.y <= 1.61, `Seharusnya tertahan di depan dinding (y=${blocked.y})`);

  // Try walking through the door opening (x = 2.5m, z: 1.5m -> 2.5m)
  const passed = resolveCameraMovement({ x: 2.5, y: 1.5 }, { x: 2.5, y: 2.5 }, segments, 0.3);
  assert.ok(Math.abs(passed.y - 2.5) < 1e-9);

  // Try walking through window wall w-win (x = 1.75m, z: 5.5m -> 6.5m) -> blocked!
  const winBlocked = resolveCameraMovement({ x: 1.75, y: 5.5 }, { x: 1.75, y: 6.5 }, segments, 0.3);
  assert.ok(winBlocked.y <= 5.61, `Jendela harus tetap menahan kamera (y=${winBlocked.y})`);
});

