import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cn } from "@/lib/utils";

type CardOwnProps<T extends ElementType> = {
  as?: T;
  /** Adds the hover-lift used for clickable cards (sermons, events, ministries). */
  interactive?: boolean;
  className?: string;
};

type CardProps<T extends ElementType> = CardOwnProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof CardOwnProps<T>>;

/**
 * The one card shell for the whole site: white, rounded-2xl, soft
 * shadow, no hard border. Pass `interactive` for anything that links
 * or opens something, to get the shared hover-lift.
 */
export function Card<T extends ElementType = "div">({
  as,
  interactive = false,
  className,
  ...props
}: CardProps<T>) {
  const Component = as ?? "div";
  return (
    <Component
      className={cn(
        "rounded-2xl bg-white shadow-soft",
        interactive && "transition-transform duration-300 hover:-translate-y-1 hover:shadow-lift",
        className
      )}
      {...props}
    />
  );
}
