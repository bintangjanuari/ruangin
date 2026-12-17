import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export interface NavItem {
  label: string;
  href: string;
}

export interface SiteHeaderProps {
  brandHref?: string;
  brandSuffix?: ReactNode;
  bordered?: boolean;
  navLinks?: readonly NavItem[];
  actions?: ReactNode;
}

export function SiteHeader({
  brandHref = "/",
  brandSuffix,
  bordered = false,
  navLinks = [],
  actions,
}: SiteHeaderProps) {
  return (
    <header
      className={`w-full bg-canvas ${bordered ? "border-b border-hairline-soft" : ""
        }`.trim()}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-4 min-w-0">
          <BrandLogo href={brandHref} tone="dark" size="md" />
          {brandSuffix}
        </div>

        {navLinks.length > 0 ? (
          <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-8">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-semibold leading-[1.43] text-ink-soft py-2 hover:text-ink transition-colors duration-150 ease-out"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        ) : null}

        {actions ? (
          <div className="flex items-center gap-4 shrink-0">{actions}</div>
        ) : null}
      </div>
    </header>
  );
}

