import type { FloorPlanGeometry, Opening, Point2D, WallSegment } from "../../types/geometry";

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_RE.test(value);
}

export function validateAuthCredentials(
  body: unknown
): ValidationResult<{ email: string; password: string }> {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Payload autentikasi tidak valid." };
  }
  const { email, password } = body as Record<string, unknown>;
  if (typeof email !== "string" || !EMAIL_RE.test(email.trim())) {
    return { ok: false, error: "Format email tidak valid." };
  }
  if (typeof password !== "string" || password.length < 6) {
    return { ok: false, error: "Password minimal 6 karakter." };
  }
  return { ok: true, data: { email: email.trim().toLowerCase(), password } };
}

export function validateProjectTitle(value: unknown): ValidationResult<string> {
  if (typeof value !== "string") {
    return { ok: false, error: "Judul proyek wajib diisi." };
  }
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 120) {
    return { ok: false, error: "Judul proyek harus 1–120 karakter." };
  }
  return { ok: true, data: trimmed };
}

function isFinitePoint(p: unknown): p is Point2D {
  if (!p || typeof p !== "object") return false;
  const { x, y } = p as Record<string, unknown>;
  return typeof x === "number" && Number.isFinite(x) && typeof y === "number" && Number.isFinite(y);
}

function isValidWall(w: unknown): w is WallSegment {
  if (!w || typeof w !== "object") return false;
  const { id, start, end, thickness } = w as Record<string, unknown>;
  return (
    typeof id === "string" &&
    id.length > 0 &&
    isFinitePoint(start) &&
    isFinitePoint(end) &&
    typeof thickness === "number" &&
    Number.isFinite(thickness) &&
    thickness > 0
  );
}

function isValidOpening(o: unknown): o is Opening {
  if (!o || typeof o !== "object") return false;
  const { id, wallId, type, offset, width, height, sillHeight } = o as Record<string, unknown>;
  return (
    typeof id === "string" &&
    id.length > 0 &&
    typeof wallId === "string" &&
    wallId.length > 0 &&
    (type === "door" || type === "window") &&
    typeof offset === "number" &&
    Number.isFinite(offset) &&
    offset >= 0 &&
    typeof width === "number" &&
    Number.isFinite(width) &&
    width > 0 &&
    typeof height === "number" &&
    Number.isFinite(height) &&
    height > 0 &&
    typeof sillHeight === "number" &&
    Number.isFinite(sillHeight) &&
    sillHeight >= 0
  );
}

export function validateGeometryJson(
  value: unknown
): ValidationResult<FloorPlanGeometry> {
  if (!value || typeof value !== "object") {
    return { ok: false, error: "geometry_json harus berupa objek." };
  }
  const obj = value as Record<string, unknown>;
  const scale = obj.scale as Record<string, unknown> | undefined;
  if (
    !scale ||
    typeof scale !== "object" ||
    typeof scale.pixelsPerMeter !== "number" ||
    !Number.isFinite(scale.pixelsPerMeter) ||
    scale.pixelsPerMeter <= 0
  ) {
    return { ok: false, error: "scale.pixelsPerMeter harus angka positif." };
  }
  if (
    typeof obj.wallHeight !== "number" ||
    !Number.isFinite(obj.wallHeight) ||
    obj.wallHeight <= 0
  ) {
    return { ok: false, error: "wallHeight harus angka positif." };
  }
  if (!Array.isArray(obj.walls) || !obj.walls.every(isValidWall)) {
    return { ok: false, error: "walls tidak valid." };
  }
  if (!Array.isArray(obj.openings) || !obj.openings.every(isValidOpening)) {
    return { ok: false, error: "openings tidak valid." };
  }

  return {
    ok: true,
    data: {
      scale: { pixelsPerMeter: scale.pixelsPerMeter },
      wallHeight: obj.wallHeight,
      walls: obj.walls,
      openings: obj.openings,
    },
  };
}

