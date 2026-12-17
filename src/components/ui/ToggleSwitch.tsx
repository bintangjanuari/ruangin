"use client";

export interface ToggleSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
  disabled?: boolean;
}

export function ToggleSwitch({
  checked,
  onChange,
  ariaLabel,
  disabled = false,
}: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`w-11 h-6 rounded-full p-1 flex items-center transition-colors duration-150 ease-out shrink-0 disabled:opacity-50 ${checked ? "bg-primary justify-end" : "bg-hairline-soft justify-start"
        }`}
    >
      <span className="w-4 h-4 rounded-full bg-on-primary shadow-xs" />
    </button>
  );
}

