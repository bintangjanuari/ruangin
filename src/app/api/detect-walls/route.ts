import { NextResponse } from "next/server";
import { handleRouteError, parseJsonBody } from "@/lib/http/route-helpers";
import {
  parsePositiveDimension,
  validateFloorPlanFile,
} from "@/lib/validation/upload";
import { detectWallsFromImage } from "@/services/wall-detection-service";

const DEFAULT_CANVAS_WIDTH = 800;
const DEFAULT_CANVAS_HEIGHT = 600;

async function extractDetectionInput(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return { error: "Payload multipart tidak valid." } as const;
    }
    const validated = validateFloorPlanFile(formData.get("image"));
    if (!validated.ok) {
      return { error: validated.error } as const;
    }
    const { file } = validated.data;
    const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    return {
      imageSource: `data:${file.type};base64,${base64}`,
      canvasWidth: parsePositiveDimension(
        formData.get("canvasWidth"),
        DEFAULT_CANVAS_WIDTH
      ),
      canvasHeight: parsePositiveDimension(
        formData.get("canvasHeight"),
        DEFAULT_CANVAS_HEIGHT
      ),
    } as const;
  }

  const body = await parseJsonBody(request);
  if (!body || typeof body !== "object") {
    return { error: "Payload JSON tidak valid." } as const;
  }
  const { imageUrl, canvasWidth, canvasHeight } = body as Record<string, unknown>;
  if (
    typeof imageUrl !== "string" ||
    (!imageUrl.startsWith("https://") && !imageUrl.startsWith("http://"))
  ) {
    return { error: "imageUrl harus berupa URL http(s) yang valid." } as const;
  }

  return {
    imageSource: imageUrl,
    canvasWidth: parsePositiveDimension(canvasWidth, DEFAULT_CANVAS_WIDTH),
    canvasHeight: parsePositiveDimension(canvasHeight, DEFAULT_CANVAS_HEIGHT),
  } as const;
}

export async function POST(request: Request) {
  try {
    const input = await extractDetectionInput(request);
    if ("error" in input) {
      return NextResponse.json({ error: input.error }, { status: 400 });
    }

    const walls = await detectWallsFromImage(input);
    return NextResponse.json({ walls });
  } catch (error) {
    return handleRouteError(error);
  }
}

