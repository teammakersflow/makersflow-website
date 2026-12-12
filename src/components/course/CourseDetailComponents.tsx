import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Users, Clock, BarChart3, ArrowLeft, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { CurriculumAccordion } from "@/components/course/CurriculumAccordion";
import { type CourseDetail, type Module, type Review, submitCourseReview, fetchMyCourseReview } from "@/lib/explore-data";
import Folder from "@/components/Folder";
import { apiClient } from "@/lib/auth/apiClient";
import { courseService } from "@/lib/courseService";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LEVEL_TINT: Record<string, string> = {
  beginner: "bg-sprout text-sprout-ink",
  intermediate: "bg-butter text-butter-ink",
  advanced: "bg-peach text-peach-ink",
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="sticker flex items-center gap-3 p-4">
      <span className="grid size-11 place-items-center rounded-2xl border-2 border-navy bg-mint text-mint-ink">{icon}</span>
      <div>
        <p className="text-sm text-slate">{label}</p>
        <p className="font-display text-lg font-semibold">{value}</p>
      </div>
    </div>
  );
}

export function SkeletonRows() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-[20px] border-2 border-line bg-cloud" />
      ))}
    </div>
  );
}

export function StickyEnrollBar({
  course, enrolled, enrolling, onEnroll, show, offset = false,
}: { course: CourseDetail; enrolled: boolean; enrolling: boolean; onEnroll: () => void; show: boolean; offset?: boolean }) {
  const free = course.is_free || course.price === 0;
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -20, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={cn("sticky z-20 border-b-2 border-navy bg-card", offset ? "top-16" : "top-0")}
        >
          <div className="mx-auto flex w-full max-w-[1296px] items-center justify-between gap-4 px-6 py-3">
            <p className="truncate font-display text-base font-semibold">{course.title}</p>
            <Button onClick={onEnroll} disabled={enrolling} size="sm" className="shrink-0">
              {enrolled ? "Continue learning" : free ? "Enroll for free" : `Enroll · ₹${(course.price ?? 0).toLocaleString("en-IN")}`}
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CourseHero({
  course, onBack, onSelectReviewsTab,
}: { course: CourseDetail; onBack: () => void; onSelectReviewsTab?: () => void }) {
  const lvl = course.level?.toLowerCase() ?? "";
  const reviews = course.total_reviews ?? 0;
  return (
    <section className="mx-auto w-full max-w-[1296px] px-6 pt-6">
      <button onClick={onBack} className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-full font-display text-sm font-semibold text-teal hover:underline focus-visible:outline-3 focus-visible:outline-teal">
        <ArrowLeft className="size-4" aria-hidden /> Back to Courses
      </button>
      <div className="grid items-center gap-8 rounded-[24px] border-2 border-navy bg-mint p-6 shadow-sticker dark:bg-card md:p-10 lg:grid-cols-[1fr_420px]">
        <div>
          <div className="flex flex-wrap gap-2">
            {course.category && <span className="rounded-full border-2 border-navy bg-card px-3 py-1 text-xs font-semibold">{course.category}</span>}
            {lvl && <span className={cn("rounded-full border-2 border-navy px-3 py-1 text-xs font-semibold", LEVEL_TINT[lvl] ?? "bg-card")}>{cap(lvl)}</span>}
          </div>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight md:text-5xl">{course.title}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-body-slate dark:text-muted-foreground">
            {course.instructor_name && <span>by <strong className="text-foreground">{course.instructor_name}</strong></span>}
            {reviews > 0 && course.rating != null && (
              <button type="button" onClick={onSelectReviewsTab} className="inline-flex min-h-11 items-center gap-1.5 rounded-full hover:underline focus-visible:outline-3 focus-visible:outline-teal">
                <Star className="size-4 fill-sunshine text-sunshine" aria-hidden />
                <strong className="text-foreground">{course.rating.toFixed(1)}</strong> ({reviews} {reviews === 1 ? "review" : "reviews"})
              </button>
            )}
            {course.enrolled_count > 0 && (<span className="inline-flex items-center gap-1.5">
              <Users className="size-4" aria-hidden />
              {course.enrolled_count > 0 ? `${course.enrolled_count.toLocaleString("en-IN")} enrolled` : "Be the first to enroll"}
            </span>)}
            {course.duration_hours != null && (
              <span className="inline-flex items-center gap-1.5"><Clock className="size-4" aria-hidden /> {course.duration_hours}h total</span>
            )}
          </div>
        </div>
        {course.thumbnail_url && (
          <img src={course.thumbnail_url} alt="" className="aspect-video w-full rounded-[20px] border-2 border-navy object-cover shadow-sticker" />
        )}
      </div>
    </section>
  );
}

// ─── FolderWithTooltip ────────────────────────────────────────────────────────

function FolderWithTooltip({
  isEmpty,
  children,
}: {
  isEmpty: boolean;
  children: React.ReactNode;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      className="shrink-0 relative"
      style={{ transform: "scale(0.6)", transformOrigin: "left center" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {children}
      {isEmpty && hovered && (
        <div
          className="pointer-events-none absolute whitespace-nowrap rounded-lg bg-foreground/90 px-3 py-1.5 text-xs font-medium text-background shadow-lg"
          style={{ bottom: "110%", left: "50%", transform: "translateX(-50%)" }}
        >
          No resources available
          <span
            className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent"
            style={{ borderTopColor: "rgba(0,0,0,0.85)" }}
          />
        </div>
      )}
    </div>
  );
}

// ─── OverviewTab ──────────────────────────────────────────────────────────────

export function OverviewTab({
  course,
  onSelectReviewsTab,
}: {
  course: CourseDetail;
  onSelectReviewsTab?: () => void;
}) {
  // Fetch real admin-uploaded resources for this course's lessons
  const { data: courseResources = [] } = useQuery({
    queryKey: ["course-resources", course.id],
    queryFn: async () => {
      // Get all lesson IDs for this course via courseService
      const lessonIds = await courseService.getLessonIdsForCourse(course.id);
      if (!lessonIds || lessonIds.length === 0) return [];

      try {
        const validIds = lessonIds.filter((id) => id && !isNaN(Number(id)));
        if (validIds.length === 0) return [];
        const results = await Promise.allSettled(
          validIds.map((id) => apiClient.get<any>(`/lesson-resources/lesson/${id}`))
        );
        const allResources: any[] = [];
        for (const res of results) {
          if (res.status === "fulfilled") {
            const list = res.value?.data ?? (Array.isArray(res.value) ? res.value : []);
            if (Array.isArray(list)) {
              allResources.push(...list);
            }
          }
        }
        return allResources;
      } catch {
        return [];
      }
    },
    staleTime: 60_000,
  });

  const resourceTitles = courseResources.map((r: { title: string }) => r.title);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-foreground">About this course</h2>
        <p className="mt-3 leading-relaxed text-muted-foreground">{course.description}</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {course.duration_hours != null && (
          <Stat
            icon={<Clock className="h-5 w-5" />}
            label="Duration"
            value={`${course.duration_hours}h`}
          />
        )}
        <Stat
          icon={<BarChart3 className="h-5 w-5" />}
          label="Level"
          value={
            course.level
              ? course.level.charAt(0).toUpperCase() + course.level.slice(1)
              : "All levels"
          }
        />
        {course.enrolled_count > 0 && (<Stat
          icon={<Users className="h-5 w-5" />}
          label="Enrolled"
          value={course.enrolled_count > 0 ? course.enrolled_count.toLocaleString() : "—"}
        />)}
      </div>

      {/* 3D Interactive Project Folder */}
      <div className="sticker/60 p-4 backdrop-blur-md">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          {/* Folder wrapper — tooltip shown on hover when empty */}
          <FolderWithTooltip isEmpty={resourceTitles.length === 0}>
            <Folder
              color="var(--primary)"
              size={1}
              items={resourceTitles.slice(0, 3)}
            />
          </FolderWithTooltip>
          <div className="sm:pl-4">
            <h3 className="font-display text-base font-bold text-foreground">
              Course Resources &amp; Files
            </h3>
            <p className="mt-1 text-xs text-muted-foreground max-w-md">
              {resourceTitles.length === 0
                ? "No downloadable resources have been added to this course yet."
                : `${resourceTitles.length} file${resourceTitles.length !== 1 ? "s" : ""} available — click the folder to explore.`}
            </p>
            {resourceTitles.length > 0 && (
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {resourceTitles.slice(0, 6).map((name: string) => (
                  <li
                    key={name}
                    className="rounded-full bg-mint px-2.5 py-0.5 text-xs font-semibold text-mint-ink"
                  >
                    {name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Student Reviews Preview Banner */}
      <div className="sticker p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-base font-bold text-foreground flex items-center gap-2">
            <Star className="h-5 w-5 fill-sunshine text-sunshine" />
            Student Reviews &amp; Rating ({course.rating?.toFixed(1) ?? "—"})
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {course.total_reviews ?? 0} {course.total_reviews === 1 ? "review" : "reviews"} from enrolled makers. Read feedback or submit your own review!
          </p>
        </div>
        {onSelectReviewsTab && (
          <button
            type="button"
            onClick={onSelectReviewsTab}
            className="inline-flex min-h-11 shrink-0 items-center rounded-full border-2 border-navy bg-orange px-5 font-display text-sm font-semibold text-navy shadow-btn btn-press"
          >
            Read &amp; Write Reviews →
          </button>
        )}
      </div>
    </div>
  );
}

// ─── ReviewSubmissionForm ───────────────────────────────────────────────────

export function ReviewSubmissionForm({
  courseId,
  userId,
  enrolled,
  onSubmitted,
}: {
  courseId: string;
  userId?: string;
  enrolled: boolean;
  onSubmitted: () => void;
}) {
  const qc = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const myReviewQ = useQuery({
    queryKey: ["course", courseId, "myReview", userId],
    queryFn: () => fetchMyCourseReview(userId!, courseId),
    enabled: !!userId && enrolled,
  });

  const myReview = myReviewQ.data;

  useEffect(() => {
    if (myReview) {
      setRating(myReview.rating);
      setComment(myReview.comment ?? "");
    }
  }, [myReview]);

  if (!userId || !enrolled) {
    return (
      <div className="sticker p-5 text-center">
        <p className="text-sm font-medium text-muted-foreground">
          Enroll in this course to leave a review
        </p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await submitCourseReview(userId, courseId, rating, comment);
    setSubmitting(false);
    if (res.ok) {
      toast.success("Review submitted! Your review is pending approval and will be visible once approved. ⏳");
      qc.invalidateQueries({ queryKey: ["course", courseId] });
      qc.invalidateQueries({ queryKey: ["course", courseId, "reviews"] });
      qc.invalidateQueries({ queryKey: ["course", courseId, "myReview", userId] });
      qc.invalidateQueries({ queryKey: ["explore", "courses"] });
      onSubmitted();
    } else {
      toast.error(res.error ?? "Failed to submit review");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="sticker p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h4 className="font-display text-base font-bold text-foreground">
          {myReview ? "Your Review" : "Write a Review"}
        </h4>
        {myReview && (
          <div
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              myReview.status === "approved"
                ? "bg-sprout text-sprout-ink"
                : myReview.status === "rejected"
                ? "bg-peach text-peach-ink"
                : "bg-butter text-butter-ink"
            }`}
          >
            {myReview.status === "approved" && (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Approved</span>
              </>
            )}
            {myReview.status === "pending" && (
              <>
                <Clock className="h-3.5 w-3.5" />
                <span>Pending Admin Approval</span>
              </>
            )}
            {myReview.status === "rejected" && (
              <>
                <XCircle className="h-3.5 w-3.5" />
                <span>Rejected</span>
              </>
            )}
          </div>
        )}
      </div>

      {myReview?.status === "pending" && (
        <div className="rounded-2xl bg-butter p-3 text-sm text-butter-ink">
          ⏳ Your review has been submitted and is currently awaiting approval from an admin before appearing publicly.
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          Rating
        </label>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
              aria-pressed={star <= rating}
              className="grid size-11 place-items-center rounded-full focus-visible:outline-3 focus-visible:outline-teal"
            >
              <Star
                className={`h-6 w-6 ${
                  star <= rating ? "fill-sunshine text-sunshine" : "text-muted-foreground/30"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          Your Review
        </label>
        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="What did you learn? How was the course structure?"
          className="w-full rounded-2xl border-2 border-navy bg-card p-3 text-sm input-ring"
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-11 items-center rounded-full border-2 border-navy bg-orange px-6 font-display font-semibold text-navy shadow-btn btn-press disabled:cursor-not-allowed disabled:border-line disabled:bg-cloud disabled:text-slate disabled:shadow-none"
      >
        {submitting ? "Submitting..." : myReview ? "Update Review" : "Submit Review"}
      </button>
    </form>
  );
}

// ─── ReviewsTab ───────────────────────────────────────────────────────────────

export function ReviewsTab({
  courseId,
  userId,
  enrolled,
  reviews,
  onRefetch,
}: {
  courseId?: string;
  userId?: string;
  enrolled?: boolean;
  reviews: Review[];
  onRefetch?: () => void;
}) {
  return (
    <div className="space-y-6">
      {courseId && (
        <ReviewSubmissionForm
          courseId={courseId}
          userId={userId}
          enrolled={!!enrolled}
          onSubmitted={() => onRefetch?.()}
        />
      )}

      {(!reviews || reviews.length === 0) ? (
        <div className="sticker p-12 text-center">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-butter text-butter-ink">
            <Star className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="font-display text-lg font-semibold text-foreground">No reviews yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Be the first to review this course after enrolling!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <article key={r.id} className="sticker p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="grid size-10 place-items-center rounded-full border-2 border-navy bg-ice font-display text-sm font-bold text-ice-ink">
                    {(r.user_name ?? "A").slice(0, 1)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {r.user_name ?? "Anonymous"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(r.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={
                        i < r.rating
                          ? "h-4 w-4 fill-sunshine text-sunshine"
                          : "h-4 w-4 text-muted-foreground/30"
                      }
                    />
                  ))}
                </div>
              </div>
              {r.comment && <p className="mt-3 text-sm leading-relaxed text-foreground">{r.comment}</p>}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── InstructorTab ────────────────────────────────────────────────────────────

export function InstructorTab({ course }: { course: CourseDetail }) {
  return (
    <div className="sticker p-6">
      <div className="flex items-center gap-4">
        {course.instructor_avatar ? (
          <img
            src={course.instructor_avatar}
            alt=""
            className="size-16 rounded-full border-2 border-navy object-cover"
          />
        ) : (
          <div className="grid size-16 place-items-center rounded-full border-2 border-navy bg-ice font-display text-xl font-bold text-ice-ink">
            {(course.instructor_name ?? "E").slice(0, 1)}
          </div>
        )}
        <div>
          <h3 className="font-display text-lg font-bold text-foreground">
            {course.instructor_name ?? "MakersFlow Mentor"}
          </h3>
          <p className="text-sm text-muted-foreground">Course Instructor</p>
        </div>
      </div>
      {course.instructor_bio && (
        <p className="mt-4 leading-relaxed text-muted-foreground">{course.instructor_bio}</p>
      )}
    </div>
  );
}

// ─── CurriculumTab ────────────────────────────────────────────────────────────

export function CurriculumTab({ modules, isLoading }: { modules: Module[]; isLoading: boolean }) {
  if (isLoading) return <SkeletonRows />;
  return <CurriculumAccordion modules={modules} />;
}
