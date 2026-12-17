"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

export interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  eyebrow?: string;
  title: string;
  titleId: string;
  children: ReactNode;
}

export function ModalDialog({
  open,
  onClose,
  eyebrow,
  title,
  titleId,
  children,
}: ModalDialogProps) {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-scrim/60">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-[440px] bg-canvas text-ink border border-hairline-soft rounded-2xl p-6 flex flex-col gap-6 shadow-lg"
      >
        <header className="flex items-start justify-between gap-4">
          <div>
            {eyebrow ? (
              <p className="text-sm leading-[1.43] tracking-[0.35px] font-medium uppercase text-slate mb-1">
                {eyebrow}
              </p>
            ) : null}
            <h2
              id={titleId}
              className="text-2xl leading-[1.15] tracking-[-0.3px] font-normal text-ink"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-ink hover:bg-hairline transition-colors duration-150 shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        {children}
      </section>
    </div>
  );
}

