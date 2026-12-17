import type { ReactNode } from "react";

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="border border-hairline-soft rounded-md bg-canvas-warm p-8 sm:p-12 text-center flex flex-col items-center gap-3">
      <h2 className="text-xl font-medium text-ink">{title}</h2>
      <p className="text-sm text-graphite max-w-md text-pretty">{description}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

