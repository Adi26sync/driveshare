import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Input — 44px tall, sunken fill with hairline border. §3.4.
 * Focus = 3px accent-tint ring + accent border (no browser outline).
 * Inline validation renders BELOW the field in danger, never as a toast.
 */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, hint, error, id, ...props }, ref) => {
    const reactId = React.useId();
    const inputId = id ?? reactId;
    const describedBy = error
      ? `${inputId}-error`
      : hint
        ? `${inputId}-hint`
        : undefined;

    return (
      <div className="flex w-full flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-body-compact font-medium text-ink"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "h-11 w-full rounded-md bg-sunken px-3.5 text-body-compact text-ink",
            "border border-separator placeholder:text-ink-tertiary",
            "transition-[border-color,box-shadow] duration-[180ms] ease-apple-out",
            "focus-visible:outline-none focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent-tint",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error &&
              "border-danger focus-visible:border-danger focus-visible:ring-danger-tint",
            className,
          )}
          {...props}
        />
        {error ? (
          <p
            id={`${inputId}-error`}
            role="alert"
            className="text-caption text-danger"
          >
            {error}
          </p>
        ) : hint ? (
          <p id={`${inputId}-hint`} className="text-caption text-ink-tertiary">
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);
Input.displayName = "Input";
