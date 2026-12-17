import { NextResponse } from "next/server";
import {
  handleRouteError,
  parseJsonBody,
  requireAuthenticatedUser,
} from "@/lib/http/route-helpers";
import {
  isValidUuid,
  validateGeometryJson,
  validateProjectTitle,
} from "@/lib/validation/project";
import type { UpdateProjectInput } from "@/types/project";
import {
  deleteProject,
  getProjectById,
  updateProject,
} from "@/services/project-service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidUuid(id)) {
      return NextResponse.json({ error: "ID proyek tidak valid." }, { status: 400 });
    }

    const { supabase, user } = await requireAuthenticatedUser();
    const project = await getProjectById(supabase, id, user.id);
    return NextResponse.json({ project });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidUuid(id)) {
      return NextResponse.json({ error: "ID proyek tidak valid." }, { status: 400 });
    }

    const { supabase, user } = await requireAuthenticatedUser();
    const body = await parseJsonBody(request);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
    }

    const { title, image_url, geometry_json } = body as Record<string, unknown>;
    const updates: UpdateProjectInput = {};

    if (title !== undefined) {
      const parsedTitle = validateProjectTitle(title);
      if (!parsedTitle.ok) {
        return NextResponse.json({ error: parsedTitle.error }, { status: 400 });
      }
      updates.title = parsedTitle.data;
    }

    if (image_url !== undefined) {
      if (image_url !== null && typeof image_url !== "string") {
        return NextResponse.json({ error: "image_url tidak valid." }, { status: 400 });
      }
      updates.image_url = image_url;
    }

    if (geometry_json !== undefined) {
      const parsedGeo = validateGeometryJson(geometry_json);
      if (!parsedGeo.ok) {
        return NextResponse.json({ error: parsedGeo.error }, { status: 400 });
      }
      updates.geometry_json = parsedGeo.data;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "Minimal satu field harus diperbarui." },
        { status: 400 }
      );
    }

    const project = await updateProject(supabase, id, user.id, updates);
    return NextResponse.json({ project });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidUuid(id)) {
      return NextResponse.json({ error: "ID proyek tidak valid." }, { status: 400 });
    }

    const { supabase, user } = await requireAuthenticatedUser();
    await deleteProject(supabase, id, user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}

