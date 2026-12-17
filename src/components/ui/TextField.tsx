import type { InputHTMLAttributes } from "react";

export interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  id: string;
  label: string;
  error?: string;
}

export function TextField({
  id,
  label,
  error,
  className = "",
  ...props
}: TextFieldProps) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col gap-1 w-full">
      <label
        htmlFor={id}
        className="text-sm font-semibold leading-[1.43] text-ink"
      >
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        className={`w-full min-h-[44px] bg-canvas text-ink text-base leading-normal placeholder:text-stone py-2.5 px-0 border-0 border-b ${
          error ? "border-red-600" : "border-hairline-soft focus:border-ink"
        } rounded-none focus:outline-none transition-colors duration-150 ease-out ${className}`.trim()}
        {...props}
      />
      {error ? (
        <p id={errorId} role="alert" className="text-[13px] text-red-700 mt-1">
          {error}
        </p>
      ) : null}
    </div>
  );
}

