"use client";

export interface TabOption<T extends string = string> {
  id: T;
  label: string;
}

export interface UnderlineTabsProps<T extends string = string> {
  tabs: readonly TabOption<T>[];
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel: string;
}

export function UnderlineTabs<T extends string = string>({
  tabs,
  activeId,
  onChange,
  ariaLabel,
}: UnderlineTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="grid border-b border-hairline-soft"
      style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
    >
      {tabs.map((tab) => {
        const isSelected = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(tab.id)}
            className={`min-h-[44px] py-3 text-center text-sm font-semibold leading-[1.43] border-b-2 transition-colors duration-150 ease-out ${
              isSelected
                ? "text-ink border-ink"
                : "text-slate border-transparent hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

