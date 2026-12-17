import { NextResponse } from "next/server";
import {
  handleRouteError,
  parseJsonBody,
  requireAuthenticatedUser,
} from "@/lib/http/route-helpers";
import {
  validateGeometryJson,
  validateProjectTitle,
} from "@/lib/validation/project";
import {
  createProject,
  listUserProjects,
} from "@/services/project-service";

export async function GET() {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    const projects = await listUserProjects(supabase, user.id);
    return NextResponse.json({ projects });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    const body = await parseJsonBody(request);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
    }

    const { title, geometry_json } = body as Record<string, unknown>;
    const parsedTitle = validateProjectTitle(title);
    if (!parsedTitle.ok) {
      return NextResponse.json({ error: parsedTitle.error }, { status: 400 });
    }

    let validGeometry = undefined;
    if (geometry_json !== undefined) {
      const parsedGeo = validateGeometryJson(geometry_json);
      if (!parsedGeo.ok) {
        return NextResponse.json({ error: parsedGeo.error }, { status: 400 });
      }
      validGeometry = parsedGeo.data;
    }

    const project = await createProject(supabase, user.id, {
      title: parsedTitle.data,
      geometry_json: validGeometry,
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}

