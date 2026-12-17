export type BadgeTone = "default" | "muted";

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  default: "bg-canvas text-ink border border-hairline-soft",
  muted: "bg-hairline text-ink border border-transparent",
};

export function Badge({
  label,
  tone = "default",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] leading-[1.3] tracking-[0.2px] font-medium uppercase ${TONE_CLASSES[tone]} ${className}`.trim()}
    >
      {label}
    </span>
  );
}

