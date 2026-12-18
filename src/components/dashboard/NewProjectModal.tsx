"use client";

import { useState, type DragEvent, type FormEvent } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { TextField } from "@/components/ui/TextField";

export interface NewProjectModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: { title: string; file: File | null }) => void;
  isSubmitting?: boolean;
  error?: string | null;
}

export function NewProjectModal({
  open,
  onClose,
  onSubmit,
  isSubmitting = false,
  error = null,
}: NewProjectModalProps) {
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleClose() {
    if (isSubmitting) return;
    setTitle("");
    setFile(null);
    onClose();
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    const dropped = event.dataTransfer.files?.[0];
    if (dropped) {
      setFile(dropped);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onSubmit({ title: trimmed, file });
  }

  return (
    <ModalDialog
      open={open}
      onClose={handleClose}
      eyebrow="PROYEK BARU"
      title="Unggah Denah Lantai"
      titleId="new-project-title"
    >
      {error ? <StatusBanner tone="error" message={error} /> : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <TextField
          id="new-project-title-input"
          label="Judul Proyek"
          type="text"
          placeholder="Contoh: Vila Ubud 2 Lantai"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-ink">
            Berkas Denah 2D
          </span>
          <label
            htmlFor="floorplan-file-input"
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center gap-3 p-8 bg-canvas-warm border border-dashed rounded-md cursor-pointer transition-colors duration-150 text-center ${
              isDragging
                ? "border-ink bg-hairline/40"
                : "border-hairline-soft hover:border-ink"
            }`}
          >
            <div className="w-10 h-10 rounded-full bg-canvas border border-hairline-soft flex items-center justify-center text-ink">
              <Upload className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-sm font-semibold text-ink">
                {file
                  ? `Berkas dipilih: ${file.name}`
                  : "Seret & lepas gambar denah di sini, atau klik untuk memilih"}
              </p>
              <p className="text-[13px] text-slate">
                Format PNG atau JPG • Maksimal 20 MB
              </p>
            </div>
            <input
              id="floorplan-file-input"
              type="file"
              accept=".png,.jpg,.jpeg,image/png,image/jpeg"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="sr-only"
            />
          </label>
        </div>

        <footer className="flex items-center justify-end gap-3 pt-1">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Batal
          </Button>
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting ? "Membuat..." : "Buat & Buka Editor"}
          </Button>
        </footer>
      </form>
    </ModalDialog>
  );
}

