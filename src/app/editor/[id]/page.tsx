import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditorWorkspace } from "@/components/editor/EditorWorkspace";
import { DEMO_FLOOR_PLANS } from "@/lib/demo/floor-plans";
import { createClient } from "@/lib/supabase/server";
import { getProjectById } from "@/services/project-service";
import { DEFAULT_GEOMETRY } from "@/types/geometry";

export const metadata: Metadata = {
  title: "Editor Denah 2D | ruangin",
  description:
    "Edit garis dinding, bukaan pintu dan jendela, serta kalibrasi skala denah 2D.",
};

interface EditorPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditorPage({ params }: EditorPageProps) {
  const { id } = await params;

  if (id === "new") {
    const sample = DEMO_FLOOR_PLANS[0];
    return (
      <EditorWorkspace
        projectId="new"
        initialTitle="Proyek Denah Baru"
        initialGeometry={sample?.geometry_json ?? DEFAULT_GEOMETRY}
        underlayUrl="/images/demo/plan-rumah-45.jpg"
        walkthroughHref="/demo?mode=3d"
        shareHref="/demo?mode=3d"
      />
    );
  }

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
      <EditorWorkspace
        projectId={demo.id}
        initialTitle={demo.title}
        initialGeometry={demo.geometry_json}
        underlayUrl="/images/demo/plan-rumah-45.jpg"
        isDemoMode
        walkthroughHref={`/demo?plan=${demo.id}&mode=3d`}
        shareHref={`/demo?plan=${demo.id}&mode=3d`}
      />
    );
  }

  return (
    <EditorWorkspace
      projectId={project.id}
      initialTitle={project.title}
      initialGeometry={project.geometry_json}
      underlayUrl={project.image_url}
      walkthroughHref={`/walkthrough/${project.id}`}
      shareHref={`/walkthrough/${project.id}?share=1`}
    />
  );
}

