import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { Star, ArrowRight } from "lucide-react";
import type { CourseCard } from "@/lib/landing-data";

export function Recommended({ courses, loading }: { courses: CourseCard[]; loading: boolean }) {
  // Nothing to recommend yet: hide the section rather than show empty placeholders.
  if (!loading && courses.length === 0) return null;
  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-foreground">
            Recommended for you
          </h2>
          <p className="text-sm text-slate">Courses you might like next.</p>
        </div>
        <Link
          to="/explore"
          className="focus-ring inline-flex items-center gap-1 text-sm font-semibold text-teal hover:underline"
        >
          See all <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          : courses.length === 0
            ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} empty />)
            : courses.map((c, i) => <CourseTile key={c.id} c={c} i={i} />)}
      </div>
    </section>
  );
}

function CourseTile({ c, i }: { c: CourseCard; i: number }) {
  const price = c.is_free ? "Free" : c.price != null ? `₹${c.price.toLocaleString("en-IN")}` : "—";
  const levelColor: Record<string, string> = {
    Beginner: "bg-sprout text-sprout-ink",
    Intermediate: "bg-butter text-butter-ink",
    Advanced: "bg-peach text-peach-ink",
  };
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: i * 0.05 }}
      className="group sticker sticker-hover relative w-full overflow-hidden bg-card"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-mint">
        {c.thumbnail_url ? (
          <img
            src={c.thumbnail_url}
            alt={c.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-5xl font-bold text-mint-ink/50">
            {(c.category ?? "E")[0]}
          </div>
        )}
        {c.category && (
          <span className="absolute left-3 top-3 rounded-full bg-card px-2.5 py-1 text-xs font-semibold text-foreground">
            {c.category}
          </span>
        )}
        {c.level && (
          <span
            className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${levelColor[c.level] ?? "bg-cloud text-foreground"}`}
          >
            {c.level}
          </span>
        )}
      </div>
      <div className="space-y-2.5 p-4">
        <h3 className="line-clamp-2 font-display text-lg font-semibold leading-snug text-foreground">
          {c.title}
        </h3>
        <div className="flex items-center justify-between">
          {c.rating != null && c.total_reviews ? (
            <span className="inline-flex items-center gap-1 text-sm">
              <Star className="h-4 w-4 fill-sunshine text-butter-ink" aria-hidden />
              <span className="font-semibold text-foreground">{c.rating.toFixed(1)}</span>
              <span className="text-slate">({c.total_reviews})</span>
            </span>
          ) : (
            <span className="text-sm text-slate">New</span>
          )}
          <span
            className={`font-display text-lg font-semibold ${c.is_free ? "text-sprout-ink" : "text-foreground"}`}
          >
            {price}
          </span>
        </div>
      </div>
    </motion.article>
  );
}

function SkeletonCard({ empty }: { empty?: boolean }) {
  return (
    <div className="w-full overflow-hidden rounded-[20px] border-2 border-line bg-card">
      <div className={`aspect-[16/10] ${!empty ? "animate-pulse" : ""} bg-cloud`} />
      <div className="space-y-2.5 p-4">
        <div className={`h-4 w-4/5 rounded-lg ${!empty ? "animate-pulse" : ""} bg-cloud`} />
        <div className={`h-3 w-2/5 rounded-lg ${!empty ? "animate-pulse" : ""} bg-cloud`} />
      </div>
    </div>
  );
}