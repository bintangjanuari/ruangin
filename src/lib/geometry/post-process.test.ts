import assert from "node:assert/strict";
import test from "node:test";
import { normalizeAndSnapWalls } from "./post-process.ts";
import {
  parsePositiveDimension,
  validateFloorPlanFile,
} from "../validation/upload.ts";
import { detectWallsFromImage } from "../../services/wall-detection-service.ts";

test("normalizeAndSnapWalls scales normalized coords, orthogonalizes, and snaps corners", () => {
  const walls = normalizeAndSnapWalls(
    [
      // Slightly tilted horizontal top wall (0.1, 0.1) -> (0.5, 0.105)
      { x1: 0.1, y1: 0.1, x2: 0.5, y2: 0.105 },
      // Right wall slightly offset at top corner (0.504, 0.106) -> (0.5, 0.5)
      { x1: 0.504, y1: 0.106, x2: 0.5, y2: 0.5 },
      // Tiny noise segment that should be filtered out
      { x1: 0.2, y1: 0.2, x2: 0.202, y2: 0.202 },
    ],
    { canvasWidth: 1000, canvasHeight: 1000 }
  );

  assert.equal(walls.length, 2);
  // Top wall is nearly horizontal and right wall is nearly vertical after corner snapping
  assert.ok(Math.abs(walls[0].start.y - walls[0].end.y) < 3);
  assert.ok(Math.abs(walls[1].start.x - walls[1].end.x) < 3);
  // Snapped corner meets exactly (zero gap)
  assert.deepEqual(walls[0].end, walls[1].start);

  // Single tilted wall orthogonalizes exactly
  const [ortho] = normalizeAndSnapWalls(
    [{ x1: 0.1, y1: 0.1, x2: 0.5, y2: 0.105 }],
    { canvasWidth: 1000, canvasHeight: 1000 }
  );
  assert.equal(ortho.start.y, ortho.end.y);
});

test("validateFloorPlanFile accepts PNG/JPG and rejects invalid type or empty file", () => {
  const validPng = new File([new Uint8Array([1, 2, 3])], "plan.png", {
    type: "image/png",
  });
  assert.equal(validateFloorPlanFile(validPng).ok, true);

  const invalidType = new File([new Uint8Array([1, 2, 3])], "plan.pdf", {
    type: "application/pdf",
  });
  assert.equal(validateFloorPlanFile(invalidType).ok, false);

  const emptyFile = new File([], "empty.jpg", { type: "image/jpeg" });
  assert.equal(validateFloorPlanFile(emptyFile).ok, false);

  assert.equal(parsePositiveDimension("1200", 800), 1200);
  assert.equal(parsePositiveDimension("-5", 800), 800);
});

test("detectWallsFromImage requires apiKey and post-processes AI output", async () => {
  await assert.rejects(
    () =>
      detectWallsFromImage({
        imageSource: "https://example.com/plan.png",
        canvasWidth: 800,
        canvasHeight: 600,
        apiKey: "",
      }),
    /OPENAI_API_KEY/
  );

  const mockFetch: typeof fetch = async () =>
    new Response(
      JSON.stringify({
        choices: [
          {
            message: {
              content: JSON.stringify({
                walls: [{ x1: 0.1, y1: 0.2, x2: 0.8, y2: 0.2 }],
              }),
            },
          },
        ],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );

  const walls = await detectWallsFromImage({
    imageSource: "https://example.com/plan.png",
    canvasWidth: 800,
    canvasHeight: 600,
    apiKey: "test-key",
    fetchImpl: mockFetch,
  });

  assert.equal(walls.length, 1);
  assert.equal(walls[0].start.x, 80);
  assert.equal(walls[0].end.x, 640);
  assert.equal(walls[0].start.y, 120);
});

