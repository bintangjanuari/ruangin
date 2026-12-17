export interface Point2D {
  x: number;
  y: number;
}

export interface WallSegment {
  id: string;
  start: Point2D;
  end: Point2D;
  thickness: number;
}

export interface Opening {
  id: string;
  wallId: string;
  type: "door" | "window";
  offset: number;
  width: number;
  height: number;
  sillHeight: number;
}

export interface FloorPlanGeometry {
  scale: {
    pixelsPerMeter: number;
  };
  wallHeight: number;
  walls: WallSegment[];
  openings: Opening[];
}

export const DEFAULT_GEOMETRY: FloorPlanGeometry = {
  scale: { pixelsPerMeter: 50 },
  wallHeight: 2.8,
  walls: [],
  openings: [],
};
