"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, Wand2 } from "lucide-react";
import { EditorToolbar } from "@/components/editor/EditorToolbar";
import { FloorPlanPropertiesPanel } from "@/components/editor/FloorPlanPropertiesPanel";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ModeToggle, type ModeOption } from "@/components/ui/ModeToggle";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { useFloorPlanStore } from "@/store/floor-plan-store";
import type { FloorPlanGeometry } from "@/types/geometry";

const FloorPlanKonvaCanvas = dynamic(
  () =>
    import("@/components/editor/FloorPlanKonvaCanvas").then(
      (mod) => mod.FloorPlanKonvaCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="w-full max-w-[780px] aspect-video bg-canvas border border-hairline-soft rounded-md animate-pulse" />
    ),
  }
);

export interface EditorWorkspaceProps {
  projectId: string;
  initialTitle: string;
  initialGeometry: FloorPlanGeometry;
  underlayUrl?: string | null;
  isDemoMode?: boolean;
  walkthroughHref: string;
  shareHref: string;
}

export function EditorWorkspace({
  projectId,
  initialTitle,
  initialGeometry,
  underlayUrl = null,
  isDemoMode = false,
  walkthroughHref,
  shareHref,
}: EditorWorkspaceProps) {
  const [title, setTitle] = useState(initialTitle);
  const [opacity, setOpacity] = useState(45);
  const [isSaving, setIsSaving] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "error" | "success";
    message: string;
  } | null>(null);

  const {
    activeTool,
    selectedWallId,
    history,
    historyIndex,
    initGeometry,
    setActiveTool,
    selectWall,
    commitGeometry,
    addWall,
    moveWallEndpoint,
    deleteSelectedWall,
    addOpening,
    setPixelsPerMeter,
    setWallHeight,
    undo,
    redo,
  } = useFloorPlanStore();

  useEffect(() => {
    initGeometry(initialGeometry);
  }, [initialGeometry, initGeometry]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if ((e.key === "Delete" || e.key === "Backspace") && selectedWallId) {
        e.preventDefault();
        deleteSelectedWall();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedWallId, deleteSelectedWall]);

  const geometry = history[historyIndex] ?? initialGeometry;
  const doorCount = geometry.openings.filter((o) => o.type === "door").length;
  const windowCount = geometry.openings.filter(
    (o) => o.type === "window"
  ).length;

  const modeOptions: readonly ModeOption<"2d" | "3d">[] = [
    { id: "2d", label: "2D Denah" },
    { id: "3d", label: "3D Jalan-Jalan", href: walkthroughHref },
  ];

  function handleCalibrateScale(pixelLength: number) {
    const input = window.prompt(
      "Masukkan panjang garis acuan dalam meter (misal: 3.0):",
      "3.0"
    );
    if (!input) return;
    const meters = Number(input);
    if (Number.isNaN(meters) || meters <= 0) {
      setFeedback({
        tone: "error",
        message: "Panjang meter harus lebih besar dari 0.",
      });
      return;
    }
    const nextRatio = Math.max(10, Math.round(pixelLength / meters));
    setPixelsPerMeter(nextRatio);
    setActiveTool("select");
    setFeedback({
      tone: "success",
      message: `Skala dikalibrasi: ${nextRatio} px = 1.0 m.`,
    });
  }

  async function handleSave() {
    setFeedback(null);
    if (isDemoMode) {
      setFeedback({
        tone: "success",
        message: "Mode Demo aktif: perubahan tersimpan di sesi ini.",
      });
      return;
    }

    setIsSaving(true);
    try {
      const isNew = projectId === "new";
      const response = await fetch(
        isNew ? "/api/projects" : `/api/projects/${projectId}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim() || "Proyek Tanpa Judul",
            geometry_json: geometry,
          }),
        }
      );

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data.error ?? "Gagal menyimpan proyek.");
      }

      setFeedback({ tone: "success", message: "Denah berhasil disimpan." });
    } catch (err) {
      setFeedback({
        tone: "error",
        message:
          err instanceof Error ? err.message : "Gagal menyimpan perubahan.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleAutoDetect() {
    setFeedback(null);
    if (!underlayUrl) {
      setFeedback({
        tone: "error",
        message:
          "Unggah gambar denah terlebih dahulu sebelum menjalankan Auto-Detect Walls.",
      });
      return;
    }

    setIsDetecting(true);
    try {
      const response = await fetch("/api/detect-walls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: underlayUrl }),
      });

      const data = (await response.json()) as {
        geometry?: FloorPlanGeometry;
        error?: string;
      };

      if (!response.ok || !data.geometry) {
        throw new Error(data.error ?? "Deteksi dinding gagal.");
      }

      commitGeometry(data.geometry);
      setFeedback({
        tone: "success",
        message: `${data.geometry.walls.length} segmen dinding berhasil dideteksi.`,
      });
    } catch (err) {
      setFeedback({
        tone: "error",
        message: err instanceof Error ? err.message : "Deteksi dinding gagal.",
      });
    } finally {
      setIsDetecting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <h1 className="sr-only">Editor Denah 2D: {title}</h1>

      <header className="w-full bg-canvas border-b border-hairline-soft z-20">
        <div className="px-4 sm:px-6 min-h-16 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/dashboard"
              aria-label="Kembali ke dashboard proyek"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-hairline-soft text-ink hover:bg-hairline transition-colors duration-150 shrink-0"
            >
              <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
            </Link>
            <BrandLogo href="/" tone="dark" size="sm" />
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-label="Judul proyek"
              className="bg-transparent border-0 border-b border-transparent hover:border-hairline-soft focus:border-ink focus:outline-none text-sm font-semibold text-ink px-2 py-1 w-40 sm:w-56 truncate"
            />
          </div>

          <ModeToggle
            options={modeOptions}
            activeId="2d"
            ariaLabel="Mode tampilan"
          />

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              onClick={handleAutoDetect}
              disabled={isDetecting}
              className="border-hairline-soft hover:border-ink px-4"
            >
              <Wand2 className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">
                {isDetecting ? "Mendeteksi..." : "Auto-Detect Walls"}
              </span>
            </Button>
            <Button
              variant="secondary"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? "Menyimpan..." : "Simpan"}
            </Button>
            <ButtonLink href={shareHref} variant="primary">
              Bagikan
            </ButtonLink>
          </div>
        </div>
      </header>

      {feedback ? (
        <div className="px-4 sm:px-6 pt-3">
          <StatusBanner tone={feedback.tone} message={feedback.message} />
        </div>
      ) : null}

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[640px]">
        <main className="lg:col-span-9 relative bg-canvas-warm bg-[linear-gradient(to_right,#e2e2e2_1px,transparent_1px),linear-gradient(to_bottom,#e2e2e2_1px,transparent_1px)] bg-[size:32px_32px] flex items-center justify-center p-4 sm:p-8 pb-24 overflow-hidden">
          <FloorPlanKonvaCanvas
            geometry={geometry}
            activeTool={activeTool}
            selectedWallId={selectedWallId}
            underlayUrl={underlayUrl}
            opacity={opacity}
            onSelectWall={selectWall}
            onAddWall={addWall}
            onMoveEndpoint={moveWallEndpoint}
            onAddOpening={addOpening}
            onCalibrateScale={handleCalibrateScale}
          />

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 max-w-full px-4 flex justify-center">
            <EditorToolbar
              activeTool={activeTool}
              onSelectTool={setActiveTool}
              onUndo={undo}
              onRedo={redo}
              onDelete={deleteSelectedWall}
              canUndo={historyIndex > 0}
              canRedo={historyIndex < history.length - 1}
              canDelete={selectedWallId !== null}
            />
          </div>
        </main>

        <FloorPlanPropertiesPanel
          pixelsPerMeter={geometry.scale.pixelsPerMeter}
          wallHeight={geometry.wallHeight}
          opacity={opacity}
          wallCount={geometry.walls.length}
          doorCount={doorCount}
          windowCount={windowCount}
          isDetecting={isDetecting}
          onPixelsPerMeterChange={setPixelsPerMeter}
          onWallHeightChange={setWallHeight}
          onOpacityChange={setOpacity}
          onRedetect={handleAutoDetect}
        />
      </div>
    </div>
  );
}
