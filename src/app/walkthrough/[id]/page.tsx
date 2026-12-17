import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WalkthroughWorkspace } from "@/components/walkthrough/WalkthroughWorkspace";
import { DEMO_FLOOR_PLANS } from "@/lib/demo/floor-plans";
import { createClient } from "@/lib/supabase/server";
import { getProjectById } from "@/services/project-service";

export const metadata: Metadata = {
  title: "3D Walkthrough & Bagikan | ruangin",
  description:
    "Jelajahi model 3D ruang dan bagikan tautan tur interaktif kepada klien.",
};

interface WalkthroughPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ share?: string }>;
}

export default async function WalkthroughPage({
  params,
  searchParams,
}: WalkthroughPageProps) {
  const { id } = await params;
  const { share } = await searchParams;
  const openShareInitially = share === "1";

  let project = null;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      project = await getProjectById(supabase, id, user.id);
    }
  } catch {
    // Fall back to demo lookup when Supabase is unavailable.
  }

  if (!project) {
    const demo = DEMO_FLOOR_PLANS.find((d) => d.id === id);
    if (!demo) {
      notFound();
    }
    return (
      <WalkthroughWorkspace
        projectId={demo.id}
        projectTitle={demo.title}
        geometry={demo.geometry_json}
        editorHref={`/demo?plan=${demo.id}`}
        initialIsPublic
        initialSharePath={`/view/${demo.id}`}
        initialShareOpen={openShareInitially}
        isDemoMode
      />
    );
  }

  return (
    <WalkthroughWorkspace
      projectId={project.id}
      projectTitle={project.title}
      geometry={project.geometry_json}
      editorHref={`/editor/${project.id}`}
      initialIsPublic={project.is_public}
      initialSharePath={
        project.share_token ? `/view/${project.share_token}` : null
      }
      initialShareOpen={openShareInitially}
    />
  );
}

