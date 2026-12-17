import type { ValidationResult } from "./project.ts";

export const MAX_FLOOR_PLAN_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_IMAGE_TYPES = new Map<string, string>([
  ["image/png", "png"],
  ["image/jpeg", "jpg"],
]);

export function validateFloorPlanFile(
  file: unknown
): ValidationResult<{ file: File; ext: string }> {
  if (!(file instanceof File)) {
    return { ok: false, error: "File gambar denah wajib diunggah." };
  }
  const ext = ALLOWED_IMAGE_TYPES.get(file.type);
  if (!ext) {
    return { ok: false, error: "Format file harus PNG atau JPG." };
  }
  if (file.size <= 0 || file.size > MAX_FLOOR_PLAN_BYTES) {
    return { ok: false, error: "Ukuran file harus antara 1 byte hingga 10 MB." };
  }
  return { ok: true, data: { file, ext } };
}

export function parsePositiveDimension(
  value: unknown,
  fallback: number,
  max = 4096
): number {
  const num = typeof value === "string" ? Number(value) : value;
  if (typeof num !== "number" || !Number.isFinite(num) || num <= 0) {
    return fallback;
  }
  return Math.min(num, max);
}

