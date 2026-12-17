import Link from "next/link";

export interface BrandLogoProps {
  href?: string;
  tone?: "dark" | "light";
  size?: "sm" | "md";
}

export function BrandLogo({
  href = "/",
  tone = "dark",
  size = "md",
}: BrandLogoProps) {
  const isLight = tone === "light";
  const imgSize = size === "sm" ? 24 : 36;

  const content = (
    <span className="inline-flex items-center gap-2 shrink-0">
      {isLight ? (
        <span className="bg-canvas rounded-xs p-1 flex items-center justify-center">
          <img
            src="/logo.png"
            alt="Logo Ruangin"
            width={imgSize}
            height={imgSize}
            className="h-6 w-6 object-contain"
          />
        </span>
      ) : (
        <img
          src="/logo.png"
          alt="Logo Ruangin"
          width={imgSize}
          height={imgSize}
          className="h-9 w-9 object-contain"
        />
      )}
      <span
        className={`text-2xl leading-[1.15] tracking-[-0.3px] font-normal lowercase ${
          isLight ? "text-on-primary" : "text-ink"
        }`}
      >
        ruangin
      </span>
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link href={href} className="inline-flex items-center shrink-0">
      {content}
    </Link>
  );
}

