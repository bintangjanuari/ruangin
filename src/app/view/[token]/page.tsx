import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WalkthroughCanvas3D } from "@/components/walkthrough/WalkthroughCanvas3D";
import { WalkthroughHud } from "@/components/walkthrough/WalkthroughHud";
import { DEMO_FLOOR_PLANS } from "@/lib/demo/floor-plans";
import { createClient } from "@/lib/supabase/server";
import { getPublicProjectByToken } from "@/services/project-service";

export const metadata: Metadata = {
  title: "Tur 3D Klien | ruangin",
  description: "Jelajahi ruang 3D interaktif langsung di browser.",
};

const SHARE_TOKEN_RE = /^[A-Za-z0-9_-]{16,64}$/;

interface PublicViewPageProps {
  params: Promise<{ token: string }>;
}

export default async function PublicViewPage({ params }: PublicViewPageProps) {
  const { token } = await params;

  let title: string | null = null;
  let geometry = null;

  const demo = DEMO_FLOOR_PLANS.find((d) => d.id === token);
  if (demo) {
    title = demo.title;
    geometry = demo.geometry_json;
  } else if (SHARE_TOKEN_RE.test(token)) {
    try {
      const supabase = await createClient();
      const project = await getPublicProjectByToken(supabase, token);
      title = project.title;
      geometry = project.geometry_json;
    } catch {
      // Handled by notFound() below.
    }
  }

  if (!title || !geometry) {
    notFound();
  }

  return (
    <main className="relative w-full min-h-screen bg-scrim text-on-primary overflow-hidden">
      <h1 className="sr-only">Tur 3D Klien: {title}</h1>
      <WalkthroughCanvas3D geometry={geometry} />
      <WalkthroughHud projectTitle={title} geometry={geometry} />
    </main>
  );
}

