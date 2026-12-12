import { Check, Heart, Clock, Share2 } from "lucide-react";
import type { CourseDetail } from "@/lib/explore-data";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PriceCard({
  course, enrolled, enrolling, onEnroll,
  isFavorite = false, onToggleFavorite, isWatchLater = false, onToggleWatchLater, onShare,
}: {
  course: CourseDetail; enrolled: boolean; enrolling: boolean; onEnroll: () => void;
  isFavorite?: boolean; onToggleFavorite?: () => void; isWatchLater?: boolean; onToggleWatchLater?: () => void; onShare?: () => void;
}) {
  const free = course.is_free || course.price === 0;
  const hasDiscount = !free && course.original_price != null && course.original_price > (course.price ?? 0);
  const pct = hasDiscount ? Math.round(((course.original_price! - (course.price ?? 0)) / course.original_price!) * 100) : 0;
  const small = "flex min-h-11 items-center justify-center gap-1.5 rounded-full border-2 font-display text-xs font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-teal";

  return (
    <div className="sticker p-6">
      <div className="flex flex-wrap items-baseline gap-3">
        {free ? (
          <span className="font-display text-4xl font-bold text-[#2E7D32]">Free</span>
        ) : (
          <>
            <span className="font-display text-4xl font-bold">₹{(course.price ?? 0).toLocaleString("en-IN")}</span>
            {hasDiscount && (
              <>
                <span className="text-slate line-through">₹{course.original_price!.toLocaleString("en-IN")}</span>
                <span className="rounded-full border-2 border-navy bg-sunshine px-2 py-0.5 text-xs font-bold text-navy">-{pct}%</span>
              </>
            )}
          </>
        )}
      </div>

      <Button onClick={onEnroll} disabled={enrolling} size="lg" className="mt-5 w-full">
        {enrolled ? "Continue learning" : enrolling ? "Enrolling…" : free ? "Enroll for free" : "Enroll now"}
      </Button>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <button type="button" onClick={onToggleFavorite} aria-pressed={isFavorite}
          className={cn(small, isFavorite ? "border-navy bg-blush text-blush-ink" : "border-line text-slate hover:border-navy")}>
          <Heart className={cn("size-4", isFavorite && "fill-current")} aria-hidden /> {isFavorite ? "Saved" : "Favourite"}
        </button>
        <button type="button" onClick={onToggleWatchLater} aria-pressed={isWatchLater}
          className={cn(small, isWatchLater ? "border-navy bg-butter text-butter-ink" : "border-line text-slate hover:border-navy")}>
          <Clock className="size-4" aria-hidden /> Later
        </button>
        <button type="button" onClick={onShare} className={cn(small, "border-line text-slate hover:border-navy")}>
          <Share2 className="size-4" aria-hidden /> Share
        </button>
      </div>

      <p className="mt-3 text-center text-xs text-slate">30-day money-back guarantee</p>

      {course.what_you_will_learn.length > 0 && (
        <div className="mt-6 border-t-2 border-line pt-5">
          <h2 className="font-display text-base font-semibold">What you'll learn</h2>
          <ul className="mt-3 space-y-2.5">
            {course.what_you_will_learn.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-sprout text-sprout-ink"><Check className="size-3" aria-hidden /></span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
