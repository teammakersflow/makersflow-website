import { Link } from "@tanstack/react-router";
import { Star, Heart, BookOpen } from "lucide-react";
import type { CourseCard } from "@/lib/landing-data";
import { cn } from "@/lib/utils";

const CAT_TINT: Record<string, string> = {
  Robotics: "bg-ice text-ice-ink",
  "AI & ML": "bg-blush text-blush-ink",
  Electronics: "bg-butter text-butter-ink",
  IoT: "bg-mint text-mint-ink",
  Programming: "bg-sprout text-sprout-ink",
};
const CAT_ICON: Record<string, string> = { Robotics: "🤖", "AI & ML": "🧠", IoT: "📡", Electronics: "⚡", Programming: "💻" };
const LEVEL_TINT: Record<string, string> = {
  beginner: "bg-sprout text-sprout-ink",
  intermediate: "bg-butter text-butter-ink",
  advanced: "bg-peach text-peach-ink",
};

export function CourseCardGrid({
  c, isFav = false, onToggleFav,
}: { c: CourseCard; index: number; isFav?: boolean; onToggleFav?: (id: string) => void }) {
  const tint = (c.category && CAT_TINT[c.category]) || "bg-peach text-peach-ink";
  const icon = (c.category && CAT_ICON[c.category]) || "📚";
  const lvl = c.level?.toLowerCase() ?? "";
  const free = c.is_free || c.price === 0;
  const discount = c.original_price && c.price ? Math.round((1 - c.price / c.original_price) * 100) : null;

  return (
    <Link to="/course/$id" params={{ id: c.id }} className="group block h-full rounded-[20px] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-teal">
      <article className="sticker sticker-hover flex h-full flex-col overflow-hidden">
        <div className="relative aspect-[16/9] overflow-hidden border-b-2 border-navy">
          {c.thumbnail_url ? (
            <img src={c.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <div className={cn("flex h-full w-full flex-col items-center justify-center gap-1", tint)}>
              <span className="text-4xl" aria-hidden>{icon}</span>
              <span className="font-display text-lg font-semibold">{c.category ?? "Course"}</span>
            </div>
          )}
          {lvl && (
            <span className={cn("absolute left-3 top-3 rounded-full border-2 border-navy px-2.5 py-0.5 text-xs font-semibold capitalize", LEVEL_TINT[lvl] ?? "bg-white text-navy")}>
              {lvl}
            </span>
          )}
          {free ? (
            <span className="absolute right-3 top-3 rounded-full border-2 border-navy bg-leaf px-2.5 py-0.5 text-xs font-bold text-navy">Free</span>
          ) : discount && discount > 0 ? (
            <span className="absolute right-3 top-3 rounded-full border-2 border-navy bg-sunshine px-2.5 py-0.5 text-xs font-bold text-navy">{discount}% off</span>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col gap-2 p-4">
          <div className="flex items-center gap-1.5 text-xs text-slate">
            {c.category && <span className={cn("rounded-full px-2 py-0.5 font-semibold", tint)}>{c.category}</span>}
            {c.instructor_name && <span className="truncate">{c.instructor_name}</span>}
          </div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 flex-1 text-lg font-semibold leading-snug">{c.title}</h3>
            {onToggleFav && (
              <button
                type="button"
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onToggleFav(c.id); }}
                aria-label={isFav ? "Remove from favourites" : "Add to favourites"}
                aria-pressed={isFav}
                className="grid size-11 shrink-0 place-items-center rounded-full text-slate hover:text-berry"
              >
                <Heart className={cn("size-5", isFav && "fill-berry text-berry")} />
              </button>
            )}
          </div>
          {c.rating != null && (c.total_reviews ?? 0) > 0 && (
            <p className="inline-flex items-center gap-1 text-sm">
              <Star className="size-4 fill-sunshine text-sunshine" aria-hidden />
              <span className="font-semibold">{c.rating.toFixed(1)}</span>
              <span className="text-slate">({c.total_reviews!.toLocaleString("en-IN")} {c.total_reviews === 1 ? "review" : "reviews"})</span>
            </p>
          )}
          <div className="mt-auto flex items-center justify-between border-t-2 border-line pt-3">
            {free ? (
              <span className="font-display text-xl font-bold text-[#2E7D32]">Free</span>
            ) : (
              <span className="flex items-baseline gap-2">
                <span className="font-display text-xl font-bold">₹{(c.price ?? 0).toLocaleString("en-IN")}</span>
                {c.original_price && c.original_price > (c.price ?? 0) && (
                  <span className="text-sm text-slate line-through">₹{c.original_price.toLocaleString("en-IN")}</span>
                )}
              </span>
            )}
            <span className="inline-flex items-center gap-1 font-display text-sm font-semibold text-teal">
              <BookOpen className="size-4" aria-hidden /> View course
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

export function CourseCardSkeleton() {
  return (
    <div className="sticker overflow-hidden" aria-hidden>
      <div className="aspect-[16/9] animate-pulse border-b-2 border-navy bg-cloud" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-2/5 animate-pulse rounded-full bg-cloud" />
        <div className="h-5 w-4/5 animate-pulse rounded-lg bg-cloud" />
        <div className="h-5 w-1/3 animate-pulse rounded-lg bg-cloud" />
      </div>
    </div>
  );
}
