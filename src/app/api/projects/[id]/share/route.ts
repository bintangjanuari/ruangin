import { NextResponse } from "next/server";
import {
  handleRouteError,
  parseJsonBody,
  requireAuthenticatedUser,
} from "@/lib/http/route-helpers";
import { isValidUuid } from "@/lib/validation/project";
import { setProjectShareStatus } from "@/services/project-service";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidUuid(id)) {
      return NextResponse.json({ error: "ID proyek tidak valid." }, { status: 400 });
    }

    const { supabase, user } = await requireAuthenticatedUser();
    const rawBody = await request.text();
    const body = rawBody
      ? await parseJsonBody(new Request(request.url, { method: "POST", body: rawBody }))
      : {};

    const isPublic =
      body && typeof body === "object" && "is_public" in body
        ? (body as { is_public: unknown }).is_public
        : true;

    if (typeof isPublic !== "boolean") {
      return NextResponse.json(
        { error: "is_public harus berupa boolean." },
        { status: 400 }
      );
    }

    const result = await setProjectShareStatus(supabase, id, user.id, isPublic);
    return NextResponse.json({
      ...result,
      share_path: result.share_token ? `/view/${result.share_token}` : null,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

