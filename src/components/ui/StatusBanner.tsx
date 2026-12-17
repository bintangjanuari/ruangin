import { AlertCircle, CheckCircle2 } from "lucide-react";

export interface StatusBannerProps {
  tone: "error" | "success";
  message: string;
}

export function StatusBanner({ tone, message }: StatusBannerProps) {
  const isError = tone === "error";
  const Icon = isError ? AlertCircle : CheckCircle2;

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex items-start gap-2.5 p-3 rounded-md border text-sm leading-snug ${
        isError
          ? "bg-red-50 border-red-200 text-red-900"
          : "bg-emerald-50 border-emerald-200 text-emerald-900"
      }`}
    >
      <Icon className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

