import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { handleRouteError, parseJsonBody } from "@/lib/http/route-helpers";
import { validateAuthCredentials } from "@/lib/validation/project";

export async function POST(request: Request) {
  try {
    const body = await parseJsonBody(request);
    const parsed = validateAuthCredentials(body);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { user: data.user ? { id: data.user.id, email: data.user.email } : null },
      { status: 201 }
    );
  } catch (error) {
    return handleRouteError(error);
  }
}

