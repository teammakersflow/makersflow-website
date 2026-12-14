import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { Play, Clock, ChevronRight, BookOpen } from "lucide-react";
import type { ContinueLesson } from "@/lib/dashboard-data";

/* MakersFlow redesign 2026 — "Continue learning" sticker card with an
   animated progress bar and an orange Resume button. */

export function ContinueLearning({ lesson }: { lesson: ContinueLesson | null }) {
  if (!lesson) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-4 rounded-[24px] border-2 border-dashed border-line bg-card p-[40px] text-center"
      >
        <div className="grid h-[64px] w-[64px] place-items-center rounded-[18px] bg-mint">
          <BookOpen className="h-[32px] w-[32px] text-mint-ink" aria-hidden />
        </div>
        <div>
          <h2 className="font-display text-2xl font-semibold text-foreground">
            Nothing in progress yet
          </h2>
          <p className="mt-1 text-[15px] text-slate">Pick a course to start your first lesson.</p>
        </div>
        <Link
          to="/explore"
          className="focus-ring inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-navy bg-orange px-6 font-display text-base font-semibold text-navy shadow-btn btn-press"
        >
          Browse courses <ChevronRight className="h-4 w-4" aria-hidden />
        </Link>
      </motion.section>
    );
  }

  const pct = Math.max(0, Math.min(100, Math.round(lesson.progress)));
  const last = lesson.last_watched_at
    ? new Date(lesson.last_watched_at).toLocaleString("en-IN", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="sticker flex flex-col gap-6 bg-card p-6 sm:flex-row sm:items-center sm:p-7"
    >
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-[16px] bg-mint sm:w-[220px]">
        {lesson.course_thumbnail ? (
          <img src={lesson.course_thumbnail} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="grid h-full w-full place-items-center">
            <BookOpen className="h-12 w-12 text-mint-ink" aria-hidden />
          </span>
        )}
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-navy bg-orange">
            <Play className="ml-0.5 h-6 w-6 fill-navy text-navy" aria-hidden />
          </span>
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-teal">
          Continue learning
        </p>
        <h2 className="mt-1.5 font-display text-2xl font-semibold leading-snug text-foreground sm:text-3xl">
          {lesson.lesson_title}
        </h2>
        <p className="mt-1 text-[15px] text-slate">{lesson.course_title}</p>

        <div className="mt-4 flex items-center gap-3">
          <div
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Course progress"
            className="h-3 flex-1 overflow-hidden rounded-full bg-line"
          >
            <motion.div
              className="h-full rounded-full bg-turquoise"
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            />
          </div>
          <span className="font-display text-base font-semibold tabular-nums">{pct}%</span>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4">
          <Link
            to="/learn/$courseId/$lessonId"
            params={{ courseId: lesson.course_id, lessonId: lesson.lesson_id }}
            className="focus-ring inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-navy bg-orange px-6 font-display text-base font-semibold text-navy shadow-btn btn-press"
          >
            Resume lesson
          </Link>
          {last && (
            <span className="inline-flex items-center gap-1.5 text-sm text-slate">
              <Clock className="h-4 w-4" aria-hidden /> Last watched {last}
            </span>
          )}
        </div>
      </div>
    </motion.section>
  );
}