"use client";

import { useEffect, useRef, useState } from "react";
import type Konva from "konva";
import {
  Circle,
  Group,
  Image as KonvaImage,
  Layer,
  Line,
  Rect,
  Stage,
  Text,
} from "react-konva";
import type { EditorTool } from "@/components/editor/EditorToolbar";
import {
  snapEndOrthogonal,
  snapPointToGrid,
} from "@/store/floor-plan-store";
import type { FloorPlanGeometry, Point2D, WallSegment } from "@/types/geometry";

export interface FloorPlanKonvaCanvasProps {
  geometry: FloorPlanGeometry;
  activeTool: EditorTool;
  selectedWallId: string | null;
  underlayUrl?: string | null;
  opacity: number;
  onSelectWall: (wallId: string | null) => void;
  onAddWall: (start: Point2D, end: Point2D) => void;
  onMoveEndpoint: (
    wallId: string,
    endpoint: "start" | "end",
    pos: Point2D
  ) => void;
  onAddOpening: (
    wallId: string,
    type: "door" | "window",
    offsetPx: number
  ) => void;
  onCalibrateScale: (pixelLength: number) => void;
}

const STAGE_WIDTH = 780;
const STAGE_HEIGHT = 440;

function projectPointOnWall(wall: WallSegment, pt: Point2D): number {
  const dx = wall.end.x - wall.start.x;
  const dy = wall.end.y - wall.start.y;
  const len = Math.hypot(dx, dy) || 1;
  const t = ((pt.x - wall.start.x) * dx + (pt.y - wall.start.y) * dy) / (len * len);
  return Math.min(len, Math.max(0, t * len));
}

export function FloorPlanKonvaCanvas({
  geometry,
  activeTool,
  selectedWallId,
  underlayUrl,
  opacity,
  onSelectWall,
  onAddWall,
  onMoveEndpoint,
  onAddOpening,
  onCalibrateScale,
}: FloorPlanKonvaCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({
    width: STAGE_WIDTH,
    height: STAGE_HEIGHT,
  });
  const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null);
  const [drawStart, setDrawStart] = useState<Point2D | null>(null);
  const [drawCurrent, setDrawCurrent] = useState<Point2D | null>(null);

  useEffect(() => {
    if (!underlayUrl) {
      setBgImage(null);
      return;
    }
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = underlayUrl;
    img.onload = () => setBgImage(img);
  }, [underlayUrl]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0) {
        setStageSize({
          width: Math.round(rect.width),
          height: Math.round((rect.width * 9) / 16),
        });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function getPointerCanvasPoint(stage: Konva.Stage): Point2D | null {
    const pos = stage.getPointerPosition();
    if (!pos) return null;
    const scaleX = STAGE_WIDTH / stageSize.width;
    const scaleY = STAGE_HEIGHT / stageSize.height;
    return { x: pos.x * scaleX, y: pos.y * scaleY };
  }

  function handleStageMouseDown(e: Konva.KonvaEventObject<MouseEvent>) {
    const stage = e.target.getStage();
    if (!stage) return;
    const pt = getPointerCanvasPoint(stage);
    if (!pt) return;

    if (activeTool === "wall" || activeTool === "scale") {
      const snapped = snapPointToGrid(pt);
      setDrawStart(snapped);
      setDrawCurrent(snapped);
      return;
    }

    if (e.target === stage) {
      onSelectWall(null);
    }
  }

  function handleStageMouseMove(e: Konva.KonvaEventObject<MouseEvent>) {
    if (!drawStart) return;
    const stage = e.target.getStage();
    if (!stage) return;
    const pt = getPointerCanvasPoint(stage);
    if (!pt) return;
    const snapped = snapPointToGrid(pt);
    setDrawCurrent(
      activeTool === "wall" ? snapEndOrthogonal(drawStart, snapped) : snapped
    );
  }

  function handleStageMouseUp() {
    if (!drawStart || !drawCurrent) {
      setDrawStart(null);
      setDrawCurrent(null);
      return;
    }

    const dist = Math.hypot(
      drawCurrent.x - drawStart.x,
      drawCurrent.y - drawStart.y
    );

    if (dist >= 10) {
      if (activeTool === "wall") {
        onAddWall(drawStart, drawCurrent);
      } else if (activeTool === "scale") {
        onCalibrateScale(dist);
      }
    }

    setDrawStart(null);
    setDrawCurrent(null);
  }

  function handleWallClick(
    wall: WallSegment,
    e: Konva.KonvaEventObject<MouseEvent>
  ) {
    e.cancelBubble = true;
    const stage = e.target.getStage();
    if (!stage) return;

    if (activeTool === "door" || activeTool === "window") {
      const pt = getPointerCanvasPoint(stage);
      if (!pt) return;
      const offset = projectPointOnWall(wall, pt);
      onAddOpening(wall.id, activeTool, offset);
      return;
    }

    if (activeTool === "select") {
      onSelectWall(wall.id);
    }
  }

  const scaleX = stageSize.width / STAGE_WIDTH;
  const scaleY = stageSize.height / STAGE_HEIGHT;

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[780px] aspect-video bg-canvas border border-hairline-soft rounded-md overflow-hidden"
    >
      <Stage
        width={stageSize.width}
        height={stageSize.height}
        scaleX={scaleX}
        scaleY={scaleY}
        onMouseDown={handleStageMouseDown}
        onMouseMove={handleStageMouseMove}
        onMouseUp={handleStageMouseUp}
        style={{
          cursor:
            activeTool === "wall" || activeTool === "scale"
              ? "crosshair"
              : "default",
        }}
      >
        <Layer>
          {bgImage ? (
            <KonvaImage
              image={bgImage}
              width={STAGE_WIDTH}
              height={STAGE_HEIGHT}
              opacity={opacity / 100}
              listening={false}
            />
          ) : null}

          {geometry.walls.map((wall) => {
            const isSelected = wall.id === selectedWallId;
            const midX = (wall.start.x + wall.end.x) / 2;
            const midY = (wall.start.y + wall.end.y) / 2;
            const meters = (
              Math.hypot(wall.end.x - wall.start.x, wall.end.y - wall.start.y) /
              Math.max(1, geometry.scale.pixelsPerMeter)
            ).toFixed(1);

            return (
              <Group key={wall.id}>
                <Line
                  points={[wall.start.x, wall.start.y, wall.end.x, wall.end.y]}
                  stroke={isSelected ? "#2563EB" : "#000000"}
                  strokeWidth={Math.max(5, wall.thickness * 36)}
                  hitStrokeWidth={18}
                  lineCap="square"
                  onClick={(e) => handleWallClick(wall, e)}
                />

                <Group x={midX - 24} y={midY - 10} listening={false}>
                  <Rect
                    width={48}
                    height={18}
                    cornerRadius={4}
                    fill="#FFFFFF"
                    stroke="#E2E2E2"
                  />
                  <Text
                    width={48}
                    height={18}
                    text={`${meters} m`}
                    fontSize={10}
                    fontStyle="bold"
                    fill="#111111"
                    align="center"
                    verticalAlign="middle"
                  />
                </Group>
              </Group>
            );
          })}

          {geometry.openings.map((opening) => {
            const wall = geometry.walls.find((w) => w.id === opening.wallId);
            if (!wall) return null;
            const dx = wall.end.x - wall.start.x;
            const dy = wall.end.y - wall.start.y;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len;
            const uy = dy / len;
            const widthPx = opening.width * geometry.scale.pixelsPerMeter;
            const ox = wall.start.x + ux * opening.offset;
            const oy = wall.start.y + uy * opening.offset;

            return (
              <Line
                key={opening.id}
                points={[ox, oy, ox + ux * widthPx, oy + uy * widthPx]}
                stroke={opening.type === "door" ? "#2563EB" : "#FFFFFF"}
                strokeWidth={7}
                listening={false}
              />
            );
          })}

          {activeTool === "select"
            ? geometry.walls.map((wall) => (
                <Group key={`handles-${wall.id}`}>
                  {(["start", "end"] as const).map((endpoint) => {
                    const pt = wall[endpoint];
                    return (
                      <Circle
                        key={`${wall.id}-${endpoint}`}
                        x={pt.x}
                        y={pt.y}
                        radius={6}
                        fill={
                          wall.id === selectedWallId ? "#2563EB" : "#FFFFFF"
                        }
                        stroke="#000000"
                        strokeWidth={2}
                        draggable
                        onDragEnd={(e) => {
                          onMoveEndpoint(wall.id, endpoint, {
                            x: e.target.x(),
                            y: e.target.y(),
                          });
                        }}
                      />
                    );
                  })}
                </Group>
              ))
            : null}

          {drawStart && drawCurrent ? (
            <Line
              points={[drawStart.x, drawStart.y, drawCurrent.x, drawCurrent.y]}
              stroke="#2563EB"
              strokeWidth={4}
              dash={[6, 4]}
              listening={false}
            />
          ) : null}
        </Layer>
      </Stage>
    </div>
  );
}

