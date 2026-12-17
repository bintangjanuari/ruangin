"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ShareProjectModal } from "@/components/walkthrough/ShareProjectModal";
import { WalkthroughCanvas3D } from "@/components/walkthrough/WalkthroughCanvas3D";
import { WalkthroughHud } from "@/components/walkthrough/WalkthroughHud";
import type { FloorPlanGeometry } from "@/types/geometry";

export interface WalkthroughWorkspaceProps {
  projectId: string;
  projectTitle: string;
  geometry: FloorPlanGeometry;
  editorHref: string;
  initialIsPublic: boolean;
  initialSharePath: string | null;
  initialShareOpen?: boolean;
  isDemoMode?: boolean;
}

export function WalkthroughWorkspace({
  projectId,
  projectTitle,
  geometry,
  editorHref,
  initialIsPublic,
  initialSharePath,
  initialShareOpen = false,
  isDemoMode = false,
}: WalkthroughWorkspaceProps) {
  const [shareOpen, setShareOpen] = useState(initialShareOpen);
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [sharePath, setSharePath] = useState(
    initialSharePath ?? `/view/${projectId}`
  );
  const [isUpdating, setIsUpdating] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://ruangin.app";
  const fullShareUrl = `${origin}${sharePath}`;

  async function handleTogglePublic(nextPublic: boolean) {
    setShareError(null);
    if (isDemoMode) {
      setIsPublic(nextPublic);
      return;
    }

    setIsUpdating(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_public: nextPublic }),
      });

      const data = (await response.json()) as {
        is_public?: boolean;
        share_path?: string | null;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error ?? "Gagal memperbarui status berbagi.");
      }

      setIsPublic(Boolean(data.is_public));
      if (data.share_path) {
        setSharePath(data.share_path);
      }
    } catch (err) {
      setShareError(
        err instanceof Error
          ? err.message
          : "Gagal memperbarui pengaturan akses publik."
      );
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <main className="relative w-full min-h-screen bg-scrim text-on-primary overflow-hidden">
      <h1 className="sr-only">Walkthrough 3D: {projectTitle}</h1>

      <WalkthroughCanvas3D geometry={geometry} />

      <WalkthroughHud
        projectTitle={projectTitle}
        geometry={geometry}
        backHref={editorHref}
        topRightAction={
          <Button variant="on-dark" onClick={() => setShareOpen(true)}>
            <Share2 className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Bagikan Link</span>
          </Button>
        }
      />

      <ShareProjectModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        isPublic={isPublic}
        isUpdating={isUpdating}
        shareUrl={fullShareUrl}
        previewHref={sharePath}
        error={shareError}
        onTogglePublic={handleTogglePublic}
      />
    </main>
  );
}

