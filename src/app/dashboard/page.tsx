import type { Metadata } from "next";
import {
  DashboardWorkspace,
  type DashboardProjectItem,
} from "@/components/dashboard/DashboardWorkspace";
import { DEMO_FLOOR_PLANS } from "@/lib/demo/floor-plans";
import { createClient } from "@/lib/supabase/server";
import { listUserProjects } from "@/services/project-service";

export const metadata: Metadata = {
  title: "Proyek Denah Saya | ruangin",
  description:
    "Kelola proyek denah 2D, buka editor kanvas, dan bagikan tur 3D ke klien.",
};

const DEMO_THUMBNAILS: Record<string, string> = {
  "demo-studio-apartment": "/images/demo/plan-apartemen-studio.jpg",
  "demo-rumah-2-kamar": "/images/demo/plan-rumah-45.jpg",
  "demo-kafe-minimalis": "/images/demo/plan-kafe-kemang.jpg",
};

function formatInitials(email: string): string {
  const local = email.split("@")[0] ?? "U";
  const parts = local.split(/[._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return local.slice(0, 2).toUpperCase();
}

function formatUpdatedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Baru saja";
  return `Diedit ${date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  })}`;
}

export default async function DashboardPage() {
  let userEmail: string | undefined;
  let items: DashboardProjectItem[] | null = null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      userEmail = user.email ?? "Arsitek";
      const projects = await listUserProjects(supabase, user.id);
      items = projects.map((p) => ({
        id: p.id,
        title: p.title,
        wallCount: p.geometry_json?.walls?.length ?? 0,
        updatedLabel: formatUpdatedDate(p.updated_at),
        isPublic: p.is_public,
        thumbnailUrl: p.image_url,
        editHref: `/editor/${p.id}`,
        view3dHref: `/walkthrough/${p.id}`,
        shareHref: `/walkthrough/${p.id}?share=1`,
      }));
    }
  } catch {
    // Fall back to Demo Mode when Supabase env is not configured or session is unavailable.
  }

  const isDemoMode = items === null;
  const resolvedItems: DashboardProjectItem[] =
    items ??
    DEMO_FLOOR_PLANS.map((demo, index) => ({
      id: demo.id,
      title: demo.title,
      wallCount: demo.geometry_json.walls.length,
      updatedLabel: "Denah contoh",
      isPublic: index < 2,
      thumbnailUrl: DEMO_THUMBNAILS[demo.id] ?? null,
      editHref: `/demo?plan=${demo.id}`,
      view3dHref: `/demo?plan=${demo.id}&mode=3d`,
      shareHref: `/demo?plan=${demo.id}&mode=3d`,
    }));

  return (
    <DashboardWorkspace
      initialItems={resolvedItems}
      isDemoMode={isDemoMode}
      userDisplayName={userEmail}
      userInitials={userEmail ? formatInitials(userEmail) : undefined}
    />
  );
}

