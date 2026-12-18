import { create } from "zustand";
import type { EditorTool } from "@/components/editor/EditorToolbar";
import {
  DEFAULT_GEOMETRY,
  type FloorPlanGeometry,
  type Point2D,
} from "@/types/geometry";

const GRID_SNAP_PX = 10;
const ORTHO_TOLERANCE_RAD = (8 * Math.PI) / 180;

export function snapPointToGrid(point: Point2D, grid = GRID_SNAP_PX): Point2D {
  return {
    x: Math.round(point.x / grid) * grid,
    y: Math.round(point.y / grid) * grid,
  };
}

export function snapEndOrthogonal(start: Point2D, end: Point2D): Point2D {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.hypot(dx, dy);
  if (len < 1) return end;

  const angle = Math.abs(Math.atan2(dy, dx));
  if (angle <= ORTHO_TOLERANCE_RAD || Math.abs(angle - Math.PI) <= ORTHO_TOLERANCE_RAD) {
    return { x: end.x, y: start.y };
  }
  if (Math.abs(angle - Math.PI / 2) <= ORTHO_TOLERANCE_RAD) {
    return { x: start.x, y: end.y };
  }
  return end;
}

interface FloorPlanStoreState {
  activeTool: EditorTool;
  selectedWallId: string | null;
  history: FloorPlanGeometry[];
  historyIndex: number;
  initGeometry: (geometry: FloorPlanGeometry) => void;
  setActiveTool: (tool: EditorTool) => void;
  selectWall: (wallId: string | null) => void;
  commitGeometry: (next: FloorPlanGeometry) => void;
  addWall: (start: Point2D, end: Point2D) => void;
  moveWallEndpoint: (
    wallId: string,
    endpoint: "start" | "end",
    pos: Point2D
  ) => void;
  deleteSelectedWall: () => void;
  addOpening: (
    wallId: string,
    type: "door" | "window",
    offsetPx: number
  ) => void;
  setPixelsPerMeter: (pixelsPerMeter: number) => void;
  setWallHeight: (wallHeight: number) => void;
  undo: () => void;
  redo: () => void;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

export const useFloorPlanStore = create<FloorPlanStoreState>((set, get) => ({
  activeTool: "select",
  selectedWallId: null,
  history: [DEFAULT_GEOMETRY],
  historyIndex: 0,

  initGeometry: (geometry) =>
    set({
      history: [geometry],
      historyIndex: 0,
      selectedWallId: null,
      activeTool: "select",
    }),

  setActiveTool: (activeTool) => set({ activeTool }),

  selectWall: (selectedWallId) => set({ selectedWallId }),

  commitGeometry: (next) => {
    const { history, historyIndex } = get();
    const trimmed = history.slice(0, historyIndex + 1);
    set({
      history: [...trimmed, next],
      historyIndex: trimmed.length,
    });
  },

  addWall: (rawStart, rawEnd) => {
    const start = snapPointToGrid(rawStart);
    const end = snapEndOrthogonal(start, snapPointToGrid(rawEnd));
    if (Math.hypot(end.x - start.x, end.y - start.y) < 10) return;

    const { history, historyIndex, commitGeometry } = get();
    const current = history[historyIndex];
    const id = makeId("w");

    commitGeometry({
      ...current,
      walls: [...current.walls, { id, start, end, thickness: 0.15 }],
    });
    set({ selectedWallId: id });
  },

  moveWallEndpoint: (wallId, endpoint, rawPos) => {
    const pos = snapPointToGrid(rawPos);
    const { history, historyIndex, commitGeometry } = get();
    const current = history[historyIndex];

    commitGeometry({
      ...current,
      walls: current.walls.map((w) =>
        w.id === wallId ? { ...w, [endpoint]: pos } : w
      ),
    });
  },

  deleteSelectedWall: () => {
    const { selectedWallId, history, historyIndex, commitGeometry } = get();
    if (!selectedWallId) return;
    const current = history[historyIndex];

    commitGeometry({
      ...current,
      walls: current.walls.filter((w) => w.id !== selectedWallId),
      openings: current.openings.filter((o) => o.wallId !== selectedWallId),
    });
    set({ selectedWallId: null });
  },

  addOpening: (wallId, type, offsetPx) => {
    const { history, historyIndex, commitGeometry } = get();
    const current = history[historyIndex];
    const isDoor = type === "door";

    commitGeometry({
      ...current,
      openings: [
        ...current.openings,
        {
          id: makeId(isDoor ? "door" : "win"),
          wallId,
          type,
          offset: Math.max(0, Math.round(offsetPx)),
          width: isDoor ? 0.9 : 1.2,
          height: isDoor ? 2.1 : 1.2,
          sillHeight: isDoor ? 0 : 0.9,
        },
      ],
    });
  },

  setPixelsPerMeter: (pixelsPerMeter) => {
    const { history, historyIndex, commitGeometry } = get();
    const current = history[historyIndex];
    commitGeometry({
      ...current,
      scale: { pixelsPerMeter },
    });
  },

  setWallHeight: (wallHeight) => {
    const { history, historyIndex, commitGeometry } = get();
    const current = history[historyIndex];
    commitGeometry({
      ...current,
      wallHeight,
    });
  },

  undo: () =>
    set((state) => ({
      historyIndex: Math.max(0, state.historyIndex - 1),
      selectedWallId: null,
    })),

  redo: () =>
    set((state) => ({
      historyIndex: Math.min(state.history.length - 1, state.historyIndex + 1),
      selectedWallId: null,
    })),
}));

