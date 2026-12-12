import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Cart → Checkout → Payment. A step is ticked only once the customer has
 * actually moved past it, so an empty cart can't show a completed "Checkout".
 * Completed steps are clickable to go back; steps ahead are not.
 */

export const CHECKOUT_STEPS = [
  { key: "cart", label: "Cart" },
  { key: "address", label: "Checkout" },
  { key: "payment", label: "Payment" },
] as const;

export type CheckoutStepKey = (typeof CHECKOUT_STEPS)[number]["key"];

export function stepIndexOf(step: CheckoutStepKey): number {
  return CHECKOUT_STEPS.findIndex((s) => s.key === step);
}

export function CheckoutSteps({
  current,
  onSelect,
}: {
  current: CheckoutStepKey;
  /** Called when the customer clicks a step they've already completed. */
  onSelect?: (key: CheckoutStepKey) => void;
}) {
  const currentIndex = stepIndexOf(current);

  return (
    <nav aria-label="Checkout progress">
      <ol className="flex flex-wrap items-center gap-2">
        {CHECKOUT_STEPS.map((step, index) => {
          const isDone = index < currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <li key={step.key} className="flex items-center gap-2">
              <button
                type="button"
                disabled={!isDone}
                onClick={() => isDone && onSelect?.(step.key)}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "focus-ring inline-flex min-h-11 items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-semibold transition-colors",
                  isCurrent && "bg-navy text-white dark:bg-turquoise dark:text-navy",
                  isDone && "cursor-pointer bg-mint text-mint-ink hover:brightness-95",
                  !isDone && !isCurrent && "cursor-default bg-cloud text-slate",
                )}
              >
                <span
                  className={cn(
                    "grid h-7 w-7 place-items-center rounded-full font-display text-sm font-semibold",
                    isCurrent && "bg-turquoise text-navy dark:bg-navy dark:text-turquoise",
                    isDone && "bg-teal text-white",
                    !isDone && !isCurrent && "bg-line text-slate",
                  )}
                >
                  {isDone ? <Check className="h-4 w-4" strokeWidth={3} aria-hidden /> : index + 1}
                </span>
                {step.label}
                {isDone && <span className="sr-only">(done, go back)</span>}
              </button>
              {index < CHECKOUT_STEPS.length - 1 && (
                <span
                  aria-hidden
                  className={cn("h-0.5 w-6 rounded-full", isDone ? "bg-teal" : "bg-line")}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}