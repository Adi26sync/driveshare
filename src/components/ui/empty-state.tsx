import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * EmptyState — a muted glyph, one headline, one secondary line, one action.
 * Never a bare "No data". §3.4.
 */
export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center px-6 py-14 text-center",
        className,
      )}
      {...props}
    >
      {icon && (
        <div
          className="mb-4 text-ink-tertiary [&_svg]:size-10 [&_svg]:stroke-[1.5]"
          aria-hidden
        >
          {icon}
        </div>
      )}
      <h3 className="text-h3 text-ink">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-body-compact text-ink-secondary">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
