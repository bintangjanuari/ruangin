import type { FloorPlanGeometry } from "./geometry";

export interface ProjectRecord {
  id: string;
  user_id: string;
  title: string;
  image_url: string | null;
  geometry_json: FloorPlanGeometry;
  is_public: boolean;
  share_token: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateProjectInput {
  title: string;
  geometry_json?: FloorPlanGeometry;
}

export interface UpdateProjectInput {
  title?: string;
  image_url?: string | null;
  geometry_json?: FloorPlanGeometry;
}

export interface DemoFloorPlan {
  id: string;
  title: string;
  description: string;
  geometry_json: FloorPlanGeometry;
}

