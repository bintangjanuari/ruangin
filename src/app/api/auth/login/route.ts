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
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return NextResponse.json(
        { error: "Email atau password salah." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      user: { id: data.user.id, email: data.user.email },
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

