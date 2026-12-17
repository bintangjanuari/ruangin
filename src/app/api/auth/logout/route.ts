import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { handleRouteError } from "@/lib/http/route-helpers";

export async function POST() {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      return NextResponse.json({ error: "Gagal logout." }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}

