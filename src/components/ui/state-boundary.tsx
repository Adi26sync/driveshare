"use client";

import * as React from "react";
import {
  AlertTriangle,
  Ban,
  Inbox,
  Lock,
  ServerCrash,
  WifiOff,
} from "lucide-react";
import { EmptyState } from "./empty-state";
import { Button } from "./button";
import { cn } from "@/lib/utils";

/**
 * The nine mandatory screen states from PRD §22.3 / build-prompt §1.9.
 * Every key screen must be able to render each of these. This shared primitive
 * makes that cheap: pass `state`, get a consistent, on-brand panel; only
 * `success` (and `partial`) render children.
 */
export type BoundaryState =
  | "loading"
  | "empty"
  | "success"
  | "validationError"
  | "serverError"
  | "permissionDenied"
  | "offline"
  | "partial"
  | "disabled";

export interface StateBoundaryProps {
  state: BoundaryState;
  children?: React.ReactNode;
  /** Override the default title/description per state. */
  title?: string;
  description?: string;
  /** Retry handler — surfaced for serverError and offline states. */
  onRetry?: () => void;
  /** Skeleton to show while loading; falls back to a generic shimmer block. */
  loadingFallback?: React.ReactNode;
  /** Banner text shown above children when state === "partial". */
  partialNotice?: string;
  className?: string;
}

const DEFAULTS: Record<
  Exclude<BoundaryState, "success" | "partial" | "loading">,
  { title: string; description: string; icon: React.ReactNode }
> = {
  empty: {
    title: "Nothing here yet",
    description: "When there's data to show, it will appear here.",
    icon: <Inbox />,
  },
  validationError: {
    title: "Check the highlighted fields",
    description: "Some details need a quick fix before you can continue.",
    icon: <AlertTriangle />,
  },
  serverError: {
    title: "Something went wrong on our end",
    description: "This is on us. Try again in a moment.",
    icon: <ServerCrash />,
  },
  permissionDenied: {
    title: "You don't have access to this",
    description:
      "Your role can't view this resource. Switch roles or contact an admin.",
    icon: <Lock />,
  },
  offline: {
    title: "You're offline",
    description: "We couldn't reach the network. Check your connection.",
    icon: <WifiOff />,
  },
  disabled: {
    title: "Unavailable by policy",
    description:
      "This action is turned off right now — usually a compliance or safety rule.",
    icon: <Ban />,
  },
};

function Shimmer() {
  return (
    <div
      className="space-y-3 p-6"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="sr-only">Loading…</span>
      {[100, 92, 78].map((w, i) => (
        <div
          key={i}
          className="h-4 animate-pulse rounded-md bg-subtle"
          style={{ width: `${w}%` }}
        />
      ))}
    </div>
  );
}

export function StateBoundary({
  state,
  children,
  title,
  description,
  onRetry,
  loadingFallback,
  partialNotice,
  className,
}: StateBoundaryProps) {
  if (state === "loading") {
    return <div className={className}>{loadingFallback ?? <Shimmer />}</div>;
  }

  if (state === "success") {
    return <div className={className}>{children}</div>;
  }

  if (state === "partial") {
    return (
      <div className={className}>
        <div
          role="status"
          className="mb-4 flex items-center gap-2 rounded-md bg-warning-tint px-3.5 py-2 text-body-compact text-warning"
        >
          <AlertTriangle className="size-4 shrink-0" aria-hidden />
          {partialNotice ??
            "Some data couldn't be loaded — showing what we have."}
        </div>
        {children}
      </div>
    );
  }

  const preset = DEFAULTS[state];
  const showRetry = (state === "serverError" || state === "offline") && onRetry;

  return (
    <div className={cn("rounded-lg bg-elevated", className)}>
      <EmptyState
        icon={preset.icon}
        title={title ?? preset.title}
        description={description ?? preset.description}
        action={
          showRetry ? (
            <Button variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          ) : undefined
        }
      />
    </div>
  );
}
