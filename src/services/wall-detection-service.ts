import {
  normalizeAndSnapWalls,
  type RawDetectedWall,
} from "../lib/geometry/post-process.ts";
import type { WallSegment } from "../types/geometry.ts";
import { ServiceError } from "./project-service.ts";

export interface DetectWallsParams {
  imageSource: string; // https URL or data:image/...;base64,...
  canvasWidth: number;
  canvasHeight: number;
  apiKey?: string;
  fetchImpl?: typeof fetch;
}

const WALL_SCHEMA = {
  name: "detected_walls",
  strict: true,
  schema: {
    type: "object",
    properties: {
      walls: {
        type: "array",
        items: {
          type: "object",
          properties: {
            x1: { type: "number" },
            y1: { type: "number" },
            x2: { type: "number" },
            y2: { type: "number" },
          },
          required: ["x1", "y1", "x2", "y2"],
          additionalProperties: false,
        },
      },
    },
    required: ["walls"],
    additionalProperties: false,
  },
} as const;

export async function detectWallsFromImage({
  imageSource,
  canvasWidth,
  canvasHeight,
  apiKey = process.env.OPENAI_API_KEY,
  fetchImpl = fetch,
}: DetectWallsParams): Promise<WallSegment[]> {
  if (!apiKey) {
    throw new ServiceError(
      503,
      "Layanan Auto-Detect Walls belum dikonfigurasi (OPENAI_API_KEY)."
    );
  }

  const response = await fetchImpl("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0,
      response_format: { type: "json_schema", json_schema: WALL_SCHEMA },
      messages: [
        {
          role: "system",
          content:
            "Extract straight wall centerlines from the 2D floor plan image. Return normalized coordinates in [0, 1] relative to image width and height.",
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Detect all structural wall segments." },
            { type: "image_url", image_url: { url: imageSource } },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new ServiceError(502, "Gagal memproses deteksi dinding dari layanan AI.");
  }

  const payload = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    throw new ServiceError(502, "Respons layanan deteksi dinding kosong.");
  }

  let parsed: { walls?: RawDetectedWall[] };
  try {
    parsed = JSON.parse(content) as { walls?: RawDetectedWall[] };
  } catch {
    throw new ServiceError(502, "Format koordinat dari layanan AI tidak valid.");
  }

  if (!Array.isArray(parsed.walls)) {
    throw new ServiceError(502, "Data dinding dari layanan AI tidak valid.");
  }

  return normalizeAndSnapWalls(parsed.walls, {
    canvasWidth,
    canvasHeight,
    normalized: true,
  });
}

