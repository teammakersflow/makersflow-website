import { useEffect, useRef, useState } from "react";
import { ChevronRight, Loader2, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/store-data";

/**
 * "Slide to Pay" — the deliberate, hard-to-misfire confirm control from the
 * app. Dragging is the primary gesture; the handle is also a real button so
 * keyboard and screen-reader users can confirm with Enter or Space.
 */

const COMPLETE_AT = 0.85; // fraction of the track that counts as a full slide

export function SlideToPay({
  amount,
  onComplete,
  loading = false,
  disabled = false,
  disabledReason,
}: {
  amount: number;
  onComplete: () => void;
  loading?: boolean;
  disabled?: boolean;
  /** Shown instead of the amount when the control can't be used yet. */
  disabledReason?: string;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [armed, setArmed] = useState(false);
  const startX = useRef(0);

  const locked = disabled || loading;

  // Snap back once a payment attempt finishes so a failed attempt can be retried.
  useEffect(() => {
    if (!loading) {
      setOffset(0);
      setArmed(false);
    }
  }, [loading]);

  const maxOffset = () => {
    const track = trackRef.current;
    if (!track) return 0;
    // clientWidth includes the 4px padding on each side; handle is 56px wide.
    return Math.max(track.clientWidth - 56 - 8, 0);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (locked) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startX.current = e.clientX - offset;
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging || locked) return;
    const next = Math.min(Math.max(e.clientX - startX.current, 0), maxOffset());
    setOffset(next);
    setArmed(next >= maxOffset() * COMPLETE_AT);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    setDragging(false);

    if (offset >= maxOffset() * COMPLETE_AT) {
      setOffset(maxOffset());
      onComplete();
    } else {
      setOffset(0);
      setArmed(false);
    }
  };

  const label = loading
    ? "Processing…"
    : disabled
      ? (disabledReason ?? "Complete the steps above")
      : `Slide to Pay ${formatPrice(amount)}`;

  return (
    <div className="space-y-2">
      <div
        ref={trackRef}
        className={cn(
          "relative flex h-[64px] w-full select-none items-center overflow-hidden rounded-full border-2 p-1 transition-opacity",
          locked ? "border-line bg-cloud" : "border-navy bg-orange shadow-btn",
        )}
      >
        {/* Label sits under the handle and fades as the handle covers it */}
        <span
          className={cn(
            "pointer-events-none absolute inset-0 grid place-items-center px-20 text-center font-display text-lg font-semibold",
            locked ? "text-slate" : "text-navy",
          )}
          style={{ opacity: dragging ? 0.45 : 1 }}
        >
          {label}
        </span>

        <button
          type="button"
          disabled={locked}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={(e) => {
            if (locked) return;
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onComplete();
            }
          }}
          aria-label={
            loading
              ? "Processing payment"
              : disabled
                ? (disabledReason ?? "Payment not ready")
                : `Pay ${formatPrice(amount)}. Slide right, or press Enter.`
          }
          className={cn(
            "relative grid h-[52px] w-[52px] shrink-0 touch-none place-items-center rounded-full border-2 border-navy bg-card outline-none",
            "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-teal",
            locked ? "cursor-not-allowed" : "cursor-grab active:cursor-grabbing",
            !dragging && "transition-transform duration-300 ease-out",
          )}
          style={{ transform: `translateX(${offset}px)` }}
        >
          {loading ? (
            <Loader2 className="h-6 w-6 animate-spin text-navy" />
          ) : (
            <ChevronRight
              className={cn("h-6 w-6 transition-colors", armed ? "text-teal" : "text-navy")}
            />
          )}
        </button>
      </div>

      <p className="flex items-center justify-center gap-1.5 text-[13px] text-slate">
        <Lock className="h-3.5 w-3.5" aria-hidden /> Secure payment with Razorpay. You can also
        press Enter.
      </p>
    </div>
  );
}