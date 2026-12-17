import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ServiceError } from "@/services/project-service";

export async function parseJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ServiceError(400, "Body JSON tidak valid.");
  }
}

export async function requireAuthenticatedUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new ServiceError(401, "Sesi tidak valid atau belum login.");
  }

  return { supabase, user };
}

export function handleRouteError(error: unknown) {
  if (error instanceof ServiceError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  return NextResponse.json(
    { error: "Terjadi kesalahan pada server." },
    { status: 500 }
  );
}

