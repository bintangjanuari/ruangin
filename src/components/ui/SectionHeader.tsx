export interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  as?: "h1" | "h2";
  description?: string;
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  as = "h2",
  description,
  className = "",
}: SectionHeaderProps) {
  const HeadingTag = as;
  const headingClass =
    as === "h1"
      ? "text-[32px] sm:text-[48px] leading-[1.05] sm:leading-[1.0] tracking-[-0.9px] sm:tracking-[-1.4px] font-normal text-ink text-balance"
      : "text-[24px] sm:text-[36px] leading-[1.15] sm:leading-[1.0] tracking-[-0.4px] sm:tracking-[-0.9px] font-normal text-ink text-balance";

  return (
    <div className={`flex flex-col gap-3 ${className}`.trim()}>
      <p className="text-sm leading-[1.43] tracking-[0.35px] font-medium uppercase text-slate">
        {eyebrow}
      </p>
      <HeadingTag className={headingClass}>{title}</HeadingTag>
      {description ? (
        <p className="text-lg sm:text-xl leading-[1.35] font-normal text-graphite text-pretty">
          {description}
        </p>
      ) : null}
    </div>
  );
}

