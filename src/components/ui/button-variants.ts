import { cva, type VariantProps } from "class-variance-authority";

/**
 * Button style variants. Kept in a non-client module so server components
 * (e.g. links styled as buttons) can call `buttonVariants()` directly. §3.4.
 */
export const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 select-none whitespace-nowrap",
    "font-medium transition-[transform,background-color,box-shadow,color]",
    "duration-[180ms] ease-apple-out",
    "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-accent-tint",
    "disabled:pointer-events-none disabled:opacity-40",
    "active:scale-[.985] motion-reduce:active:scale-100 motion-reduce:hover:scale-100",
  ],
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-on-accent hover:bg-accent-hover hover:scale-[1.015] active:bg-accent-pressed",
        secondary: "bg-subtle text-ink hover:bg-[#ececee] hover:scale-[1.015]",
        tertiary:
          "bg-transparent text-accent px-0 hover:text-accent-hover hover:underline underline-offset-4",
        danger:
          "bg-danger text-on-accent hover:brightness-110 hover:scale-[1.015]",
        ghost: "bg-transparent text-ink hover:bg-subtle",
      },
      size: {
        sm: "h-9 px-3.5 text-[13px]",
        md: "h-11 px-5 text-[15px]",
        lg: "h-12 px-6 text-[17px]",
      },
      shape: {
        pill: "rounded-pill",
        md: "rounded-md",
      },
    },
    compoundVariants: [{ variant: "tertiary", class: "h-auto px-0" }],
    defaultVariants: {
      variant: "primary",
      size: "md",
      shape: "md",
    },
  },
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
