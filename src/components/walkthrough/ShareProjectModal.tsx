"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Link2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { ToggleSwitch } from "@/components/ui/ToggleSwitch";

export interface ShareProjectModalProps {
  open: boolean;
  onClose: () => void;
  isPublic: boolean;
  isUpdating?: boolean;
  shareUrl: string;
  previewHref: string;
  error?: string | null;
  onTogglePublic: (next: boolean) => void;
}

export function ShareProjectModal({
  open,
  onClose,
  isPublic,
  isUpdating = false,
  shareUrl,
  previewHref,
  error = null,
  onTogglePublic,
}: ShareProjectModalProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable in non-secure contexts; input remains selectable.
    }
  }

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      eyebrow="AKSES KLIEN"
      title="Bagikan ke Klien"
      titleId="share-modal-title"
    >
      {error ? <StatusBanner tone="error" message={error} /> : null}

      <div className="flex items-center justify-between gap-4 py-3 border-y border-hairline-soft">
        <div>
          <p className="text-sm font-semibold text-ink">
            {isPublic ? "Akses Publik Aktif" : "Akses Publik Nonaktif"}
          </p>
          <p className="text-[13px] text-graphite">
            Klien dapat membuka tur 3D tanpa login
          </p>
        </div>

        <ToggleSwitch
          checked={isPublic}
          onChange={onTogglePublic}
          disabled={isUpdating}
          ariaLabel="Aktifkan akses publik"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="share-url-input"
          className="text-sm font-semibold text-ink"
        >
          Tautan Tur 3D
        </label>
        <div className="flex items-center gap-2 border-b border-hairline-soft focus-within:border-ink py-2">
          <Link2 className="w-[18px] h-[18px] text-slate shrink-0" aria-hidden="true" />
          <input
            id="share-url-input"
            type="text"
            readOnly
            value={isPublic ? shareUrl : "Aktifkan akses publik untuk membuat tautan"}
            className="w-full bg-transparent border-0 p-0 text-base text-ink focus:outline-none"
          />
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={previewHref}
          className="text-sm font-semibold text-ink hover:underline py-2"
        >
          Pratinjau Halaman Klien
        </Link>

        <Button
          variant="primary"
          disabled={!isPublic}
          onClick={handleCopy}
        >
          {copied ? (
            <Check className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Copy className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{copied ? "Tersalin" : "Salin Link"}</span>
        </Button>
      </footer>
    </ModalDialog>
  );
}

