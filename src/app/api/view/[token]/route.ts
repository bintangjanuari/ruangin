import { NextResponse } from "next/server";
import { handleRouteError } from "@/lib/http/route-helpers";
import { createClient } from "@/lib/supabase/server";
import { getPublicProjectByToken } from "@/services/project-service";

const SHARE_TOKEN_RE = /^[A-Za-z0-9_-]{16,64}$/;

type RouteContext = { params: Promise<{ token: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { token } = await context.params;
    if (!SHARE_TOKEN_RE.test(token)) {
      return NextResponse.json(
        { error: "Token berbagi tidak valid." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const project = await getPublicProjectByToken(supabase, token);
    return NextResponse.json({ project });
  } catch (error) {
    return handleRouteError(error);
  }
}

