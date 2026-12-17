import { NextResponse } from "next/server";
import {
  handleRouteError,
  requireAuthenticatedUser,
} from "@/lib/http/route-helpers";
import { isValidUuid } from "@/lib/validation/project";
import { validateFloorPlanFile } from "@/lib/validation/upload";
import {
  getProjectById,
  ServiceError,
  updateProject,
} from "@/services/project-service";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidUuid(id)) {
      return NextResponse.json({ error: "ID proyek tidak valid." }, { status: 400 });
    }

    const { supabase, user } = await requireAuthenticatedUser();
    await getProjectById(supabase, id, user.id);

    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json(
        { error: "Request harus berupa multipart/form-data." },
        { status: 400 }
      );
    }

    const validated = validateFloorPlanFile(formData.get("image"));
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    const { file, ext } = validated.data;
    const storagePath = `${user.id}/${id}.${ext}`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from("floor-plans")
      .upload(storagePath, bytes, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      throw new ServiceError(500, "Gagal mengunggah gambar denah ke storage.");
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("floor-plans").getPublicUrl(storagePath);

    const project = await updateProject(supabase, id, user.id, {
      image_url: publicUrl,
    });

    return NextResponse.json({ image_url: publicUrl, project });
  } catch (error) {
    return handleRouteError(error);
  }
}

