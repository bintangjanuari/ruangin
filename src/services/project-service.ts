import { randomBytes } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_GEOMETRY } from "../types/geometry.ts";
import type {
  CreateProjectInput,
  ProjectRecord,
  UpdateProjectInput,
} from "../types/project.ts";

export class ServiceError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const PROJECT_COLUMNS =
  "id, user_id, title, image_url, geometry_json, is_public, share_token, created_at, updated_at";

export async function listUserProjects(
  supabase: SupabaseClient,
  userId: string
): Promise<ProjectRecord[]> {
  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_COLUMNS)
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) {
    throw new ServiceError(500, "Gagal mengambil daftar proyek.");
  }

  return (data ?? []) as ProjectRecord[];
}

export async function getProjectById(
  supabase: SupabaseClient,
  projectId: string,
  userId: string
): Promise<ProjectRecord> {
  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_COLUMNS)
    .eq("id", projectId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new ServiceError(500, "Gagal mengambil detail proyek.");
  }
  if (!data) {
    throw new ServiceError(404, "Proyek tidak ditemukan.");
  }

  return data as ProjectRecord;
}

export async function createProject(
  supabase: SupabaseClient,
  userId: string,
  input: CreateProjectInput
): Promise<ProjectRecord> {
  const { data, error } = await supabase
    .from("projects")
    .insert({
      user_id: userId,
      title: input.title,
      geometry_json: input.geometry_json ?? DEFAULT_GEOMETRY,
    })
    .select(PROJECT_COLUMNS)
    .single();

  if (error || !data) {
    throw new ServiceError(500, "Gagal membuat proyek baru.");
  }

  return data as ProjectRecord;
}

export async function updateProject(
  supabase: SupabaseClient,
  projectId: string,
  userId: string,
  input: UpdateProjectInput
): Promise<ProjectRecord> {
  const updates: Record<string, unknown> = {};
  if (input.title !== undefined) updates.title = input.title;
  if (input.image_url !== undefined) updates.image_url = input.image_url;
  if (input.geometry_json !== undefined) updates.geometry_json = input.geometry_json;

  const { data, error } = await supabase
    .from("projects")
    .update(updates)
    .eq("id", projectId)
    .eq("user_id", userId)
    .select(PROJECT_COLUMNS)
    .maybeSingle();

  if (error) {
    throw new ServiceError(500, "Gagal memperbarui proyek.");
  }
  if (!data) {
    throw new ServiceError(404, "Proyek tidak ditemukan.");
  }

  return data as ProjectRecord;
}

export async function deleteProject(
  supabase: SupabaseClient,
  projectId: string,
  userId: string
): Promise<void> {
  const { data, error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new ServiceError(500, "Gagal menghapus proyek.");
  }
  if (!data) {
    throw new ServiceError(404, "Proyek tidak ditemukan.");
  }
}

export async function setProjectShareStatus(
  supabase: SupabaseClient,
  projectId: string,
  userId: string,
  isPublic: boolean
): Promise<{ is_public: boolean; share_token: string | null }> {
  const existing = await getProjectById(supabase, projectId, userId);
  const shareToken =
    isPublic && !existing.share_token
      ? randomBytes(16).toString("base64url")
      : existing.share_token;

  const { data, error } = await supabase
    .from("projects")
    .update({ is_public: isPublic, share_token: shareToken })
    .eq("id", projectId)
    .eq("user_id", userId)
    .select("is_public, share_token")
    .single();

  if (error || !data) {
    throw new ServiceError(500, "Gagal memperbarui status berbagi proyek.");
  }

  return data as { is_public: boolean; share_token: string | null };
}

export async function getPublicProjectByToken(
  supabase: SupabaseClient,
  token: string
): Promise<Pick<ProjectRecord, "id" | "title" | "geometry_json" | "share_token" | "updated_at">> {
  const { data, error } = await supabase
    .from("projects")
    .select("id, title, geometry_json, share_token, updated_at")
    .eq("share_token", token)
    .eq("is_public", true)
    .maybeSingle();

  if (error) {
    throw new ServiceError(500, "Gagal memuat proyek publik.");
  }
  if (!data) {
    throw new ServiceError(404, "Link proyek tidak ditemukan atau tidak bersifat publik.");
  }

  return data as Pick<
    ProjectRecord,
    "id" | "title" | "geometry_json" | "share_token" | "updated_at"
  >;
}

