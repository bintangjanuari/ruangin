import Link from "next/link";

export interface ModeOption<T extends string = string> {
  id: T;
  label: string;
  href?: string;
}

export interface ModeToggleProps<T extends string = string> {
  options: readonly ModeOption<T>[];
  activeId: T;
  onChange?: (id: T) => void;
  ariaLabel: string;
}

export function ModeToggle<T extends string = string>({
  options,
  activeId,
  onChange,
  ariaLabel,
}: ModeToggleProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center p-1 rounded-full bg-hairline border border-hairline-soft shrink-0"
    >
      {options.map((option) => {
        const isActive = option.id === activeId;
        const classes = `inline-flex items-center justify-center min-h-[36px] px-4 rounded-full text-sm font-semibold transition-colors duration-150 ease-out ${
          isActive
            ? "bg-primary text-on-primary"
            : "text-ink-soft hover:text-ink"
        }`;

        if (option.href && !isActive) {
          return (
            <Link key={option.id} href={option.href} className={classes}>
              {option.label}
            </Link>
          );
        }

        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange?.(option.id)}
            className={classes}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

