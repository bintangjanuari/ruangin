"use client";

import { useState, type ReactNode } from "react";
import type { CameraPose } from "@/components/walkthrough/Minimap2D";
import { WalkthroughCanvas3D } from "@/components/walkthrough/WalkthroughCanvas3D";
import { WalkthroughHud } from "@/components/walkthrough/WalkthroughHud";
import type { FloorPlanGeometry } from "@/types/geometry";

export interface WalkthroughViewportProps {
  projectTitle: string;
  geometry: FloorPlanGeometry;
  backHref?: string;
  backLabel?: string;
  topRightAction?: ReactNode;
}

export function WalkthroughViewport({
  projectTitle,
  geometry,
  backHref,
  backLabel,
  topRightAction,
}: WalkthroughViewportProps) {
  const [cameraPose, setCameraPose] = useState<CameraPose | null>(null);

  return (
    <>
      <WalkthroughCanvas3D
        geometry={geometry}
        onCameraChange={setCameraPose}
      />
      <WalkthroughHud
        projectTitle={projectTitle}
        geometry={geometry}
        cameraPose={cameraPose}
        backHref={backHref}
        backLabel={backLabel}
        topRightAction={topRightAction}
      />
    </>
  );
}

