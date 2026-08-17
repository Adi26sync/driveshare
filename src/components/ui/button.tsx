"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants, type ButtonVariantProps } from "./button-variants";

/**
 * Button — Apple system button. §3.4.
 * - Primary: accent fill, white text, no border/gradient/shadow.
 *   Hover lightens + scale(1.015); active scale(.985).
 * - Secondary: subtle grey fill, ink text.
 * - Tertiary: text-only accent with chevron affordance.
 * Shape: `pill` for marketing CTAs, `md` (default) for app/dashboard actions.
 *
 * Style variants live in ./button-variants so server components can reuse them.
 */
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, ButtonVariantProps {
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      shape,
      isLoading,
      children,
      disabled,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, shape }), className)}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        {...props}
      >
        {isLoading && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";
