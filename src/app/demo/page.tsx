import type { Metadata } from "next";
import { EditorWorkspace } from "@/components/editor/EditorWorkspace";
import { DEMO_FLOOR_PLANS } from "@/lib/demo/floor-plans";
import { DEMO_THUMBNAILS } from "@/lib/demo/thumbnails";

export const metadata: Metadata = {
  title: "Demo Editor Denah 2D | ruangin",
  description:
    "Coba editor denah 2D Ruangin secara langsung menggunakan denah contoh.",
};

interface DemoPageProps {
  searchParams: Promise<{ plan?: string }>;
}

export default async function DemoPage({ searchParams }: DemoPageProps) {
  const { plan } = await searchParams;
  const selected =
    DEMO_FLOOR_PLANS.find((item) => item.id === plan) ?? DEMO_FLOOR_PLANS[0];

  return (
    <EditorWorkspace
      projectId={selected.id}
      initialTitle={selected.title}
      initialGeometry={selected.geometry_json}
      underlayUrl={
        DEMO_THUMBNAILS[selected.id] ?? "/images/demo/plan-rumah-45.jpg"
      }
      isDemoMode
      walkthroughHref={`/walkthrough/${selected.id}`}
      shareHref={`/walkthrough/${selected.id}?share=1`}
    />
  );
}

