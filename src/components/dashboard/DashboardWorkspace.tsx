"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { UserMenu } from "@/components/ui/UserMenu";

export interface DashboardProjectItem {
  id: string;
  title: string;
  wallCount: number;
  updatedLabel: string;
  isPublic: boolean;
  thumbnailUrl: string | null;
  editHref: string;
  view3dHref: string;
  shareHref: string;
}

export interface DashboardWorkspaceProps {
  initialItems: DashboardProjectItem[];
  isDemoMode: boolean;
  userDisplayName?: string;
  userInitials?: string;
}

export function DashboardWorkspace({
  initialItems,
  isDemoMode,
  userDisplayName,
  userInitials,
}: DashboardWorkspaceProps) {
  const router = useRouter();
  const [items, setItems] = useState<DashboardProjectItem[]>(initialItems);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleLogout() {
    setErrorMessage(null);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      setErrorMessage("Gagal keluar dari sesi. Coba lagi.");
    }
  }

  async function handleRefresh() {
    if (isDemoMode) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch("/api/projects");
      if (!response.ok) {
        throw new Error("Gagal memuat daftar proyek.");
      }
      const data = (await response.json()) as {
        projects: Array<{
          id: string;
          title: string;
          image_url: string | null;
          is_public: boolean;
          updated_at: string;
          geometry_json?: { walls?: unknown[] };
        }>;
      };

      setItems(
        data.projects.map((p) => ({
          id: p.id,
          title: p.title,
          wallCount: p.geometry_json?.walls?.length ?? 0,
          updatedLabel: "Baru diperbarui",
          isPublic: p.is_public,
          thumbnailUrl: p.image_url,
          editHref: `/editor/${p.id}`,
          view3dHref: `/walkthrough/${p.id}`,
          shareHref: `/walkthrough/${p.id}?share=1`,
        }))
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Terjadi kesalahan saat memuat."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <SiteHeader
        brandHref="/"
        bordered
        brandSuffix={
          isDemoMode ? (
            <>
              <span
                className="h-4 w-px bg-hairline-soft"
                aria-hidden="true"
              />
              <Badge label="Demo Mode" tone="muted" />
            </>
          ) : null
        }
        actions={
          <UserMenu
            displayName={userDisplayName}
            initials={userInitials}
            onLogout={isDemoMode ? undefined : handleLogout}
            loginHref="/login"
          />
        }
      />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-12 py-8 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8 pb-6 border-b border-hairline-soft">
          <SectionHeader
            as="h1"
            eyebrow="WORKSPACE PROYEK"
            title="Proyek Denah Saya"
          />
          <ButtonLink href="/editor/new" variant="primary">
            <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Proyek Baru</span>
          </ButtonLink>
        </div>

        {errorMessage ? (
          <div className="mb-6 flex flex-col gap-3">
            <StatusBanner tone="error" message={errorMessage} />
            <div>
              <Button variant="secondary" onClick={handleRefresh}>
                Coba Muat Ulang
              </Button>
            </div>
          </div>
        ) : null}

        {isLoading ? (
          <div
            role="status"
            aria-live="polite"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-72 rounded-md border border-hairline-soft bg-canvas-warm animate-pulse"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="Belum ada proyek denah"
            description="Buat proyek pertama Anda dengan mengunggah gambar denah 2D dan ubah menjadi ruang 3D."
            action={
              <ButtonLink href="/editor/new" variant="primary">
                <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>Proyek Baru</span>
              </ButtonLink>
            }
          />
        ) : (
          <section
            aria-label="Daftar proyek denah"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
          >
            {items.map((item) => (
              <ProjectCard
                key={item.id}
                title={item.title}
                meta={`${item.wallCount} dinding • ${item.updatedLabel}`}
                statusLabel={item.isPublic ? "Publik" : "Draft"}
                statusTone={item.isPublic ? "default" : "muted"}
                thumbnailUrl={item.thumbnailUrl}
                thumbnailAlt={`Pratinjau denah 2D ${item.title}`}
                editHref={item.editHref}
                view3dHref={item.view3dHref}
                shareHref={item.shareHref}
              />
            ))}
          </section>
        )}
      </main>
    </div>
  );
}

