import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-gold-500 text-navy-950 hover:bg-gold-400 shadow-soft",
  secondary:
    "border border-white/30 bg-white/5 text-white backdrop-blur-sm hover:bg-white/15 [&.on-light]:border-navy-900/20 [&.on-light]:bg-transparent [&.on-light]:text-navy-900 [&.on-light]:hover:bg-navy-900/5",
  ghost: "text-current hover:bg-current/10",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: "h-11 px-6 text-sm",
  lg: "h-12 px-7 text-base",
};

type ButtonOwnProps<T extends ElementType> = {
  as?: T;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
};

type ButtonProps<T extends ElementType> = ButtonOwnProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof ButtonOwnProps<T>>;

/**
 * The only button in the design system. `primary` is the single gold
 * CTA; `secondary` is a translucent outline/glass button (pass
 * `className="on-light"` when it sits on an ivory background instead
 * of a navy one); `ghost` is for icon-only or inline text actions.
 * Renders as `<a>`/`<Link>`/`<button>` via the `as` prop so every
 * link-styled-as-button call site shares one focus ring and one
 * active-state animation.
 */
export function Button<T extends ElementType = "button">({
  as,
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonProps<T>) {
  const Component = as ?? "button";
  return (
    <Component
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all duration-200 active:scale-[0.98]",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    />
  );
}
