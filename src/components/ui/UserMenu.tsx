"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut } from "lucide-react";

export interface UserMenuProps {
  displayName?: string;
  initials?: string;
  onLogout?: () => void;
  loginHref?: string;
}

export function UserMenu({
  displayName,
  initials = "U",
  onLogout,
  loginHref = "/login",
}: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  if (!onLogout) {
    return (
      <Link
        href={loginHref}
        className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-full border border-hairline-soft bg-canvas text-sm font-semibold text-ink hover:border-ink transition-colors duration-150 ease-out"
      >
        Masuk
      </Link>
    );
  }

  return (
    <div ref={containerRef} className="relative flex items-center gap-3">
      {displayName ? (
        <span className="text-[13px] leading-[1.3] tracking-[-0.26px] text-graphite hidden sm:inline">
          {displayName}
        </span>
      ) : null}

      <button
        type="button"
        aria-label="Menu profil pengguna"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 min-h-[40px] pl-1.5 pr-3 rounded-full border border-hairline-soft bg-canvas hover:bg-canvas-warm transition-colors duration-150 ease-out"
      >
        <span className="w-6 h-6 rounded-full bg-primary text-on-primary text-[11px] font-medium flex items-center justify-center">
          {initials}
        </span>
        <ChevronDown className="w-4 h-4 text-ink" aria-hidden="true" />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-44 rounded-md border border-hairline-soft bg-canvas py-1 shadow-sm z-20"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-ink hover:bg-canvas-warm text-left"
          >
            <LogOut className="w-4 h-4 text-graphite" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}

