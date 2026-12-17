import assert from "node:assert/strict";
import test from "node:test";
import { DEMO_FLOOR_PLANS } from "../demo/floor-plans.ts";
import {
  isValidUuid,
  validateAuthCredentials,
  validateGeometryJson,
  validateProjectTitle,
} from "./project.ts";

test("validateAuthCredentials validates email and password", () => {
  const ok = validateAuthCredentials({
    email: "  User@Example.com ",
    password: "secret123",
  });
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.data.email, "user@example.com");
  }

  assert.equal(
    validateAuthCredentials({ email: "bad-email", password: "secret123" }).ok,
    false
  );
  assert.equal(
    validateAuthCredentials({ email: "a@b.com", password: "123" }).ok,
    false
  );
});

test("validateProjectTitle enforces non-empty and max 120 chars", () => {
  const ok = validateProjectTitle("  Rumah Minimalis  ");
  assert.deepEqual(ok, { ok: true, data: "Rumah Minimalis" });
  assert.equal(validateProjectTitle("   ").ok, false);
  assert.equal(validateProjectTitle("a".repeat(121)).ok, false);
});

test("isValidUuid validates UUID v4 format", () => {
  assert.equal(isValidUuid("550e8400-e29b-41d4-a716-446655440000"), true);
  assert.equal(isValidUuid("not-a-uuid"), false);
});

test("all DEMO_FLOOR_PLANS pass validateGeometryJson", () => {
  assert.ok(DEMO_FLOOR_PLANS.length >= 2);
  for (const demo of DEMO_FLOOR_PLANS) {
    const res = validateGeometryJson(demo.geometry_json);
    assert.equal(res.ok, true, `Demo ${demo.id} harus valid`);
  }
});

test("validateGeometryJson rejects invalid scale or openings", () => {
  assert.equal(
    validateGeometryJson({
      scale: { pixelsPerMeter: 0 },
      wallHeight: 2.8,
      walls: [],
      openings: [],
    }).ok,
    false
  );
});

