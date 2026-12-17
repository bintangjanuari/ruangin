import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { NavItem } from "@/components/layout/SiteHeader";

export interface SiteFooterProps {
  brandHref?: string;
  copyright: string;
  navLinks?: readonly NavItem[];
}

export function SiteFooter({
  brandHref = "/",
  copyright,
  navLinks = [],
}: SiteFooterProps) {
  return (
    <footer className="w-full bg-footer text-on-primary py-12 lg:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <BrandLogo href={brandHref} tone="light" size="sm" />
          <span className="text-[13px] leading-[1.3] tracking-[-0.26px] text-slate-soft md:ml-2">
            {copyright}
          </span>
        </div>

        {navLinks.length > 0 ? (
          <nav aria-label="Navigasi footer" className="flex flex-wrap items-center gap-6">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-base leading-normal text-on-primary hover:text-slate-soft transition-colors duration-150 ease-out"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        ) : null}
      </div>
    </footer>
  );
}

