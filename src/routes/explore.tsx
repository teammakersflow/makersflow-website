import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutGrid, List } from "lucide-react";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { useAuth } from "@/integrations/supabase/auth";
import { SearchHero } from "@/components/explore/SearchHero";
import { CategoryChips } from "@/components/explore/CategoryChips";
import { SortDropdown } from "@/components/explore/SortDropdown";
import { CourseCardGrid, CourseCardSkeleton } from "@/components/explore/CourseCardGrid";
import { EmptyState } from "@/components/explore/EmptyState";
import { fetchExploreCourses, type Category, type SortValue } from "@/lib/explore-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/explore")({
  head: () => ({
    meta: [
      { title: "Courses | MakersFlow" },
      {
        name: "description",
        content: "Browse hands-on courses in Robotics, AI, Electronics, IoT and Programming.",
      },
    ],
  }),
  component: ExplorePage,
});

function ExplorePage() {
  const { user, loading } = useAuth();
  // Server renders without a user; choose sidebar or Header only in the browser.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const ready = mounted && !loading;
  const signedIn = ready && !!user;
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category>("All");
  const [sort, setSort] = useState<SortValue>("popular");
  const [visible, setVisible] = useState(12);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const filters = useMemo(() => ({ search, category, sort }), [search, category, sort]);

  const { data, isLoading } = useQuery({
    queryKey: ["explore", filters],
    queryFn: () => fetchExploreCourses(filters),
    staleTime: 30_000,
  });

  const courses = data ?? [];
  const shown = courses.slice(0, visible);
  const hasMore = courses.length > visible;

  const reset = () => {
    setSearch("");
    setCategory("All");
    setSort("popular");
  };


  return (
    <div className={signedIn ? "flex min-h-screen w-full flex-col bg-background md:flex-row" : "min-h-screen w-full bg-background"}>
      {!ready ? null : signedIn ? <AppSidebar /> : <Header />}

      <main className="mx-auto w-full min-w-0 flex-1 max-w-[1296px] space-y-8 px-6 pb-32 pt-8 md:pb-28">
        <SearchHero
          value={search}
          onChange={(v) => {
            setSearch(v);
            setVisible(12);
          }}
        />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CategoryChips
            active={category}
            onChange={(c) => {
              setCategory(c);
              setVisible(12);
            }}
          />

          <div className="flex shrink-0 items-center gap-3">
            <AnimatePresence mode="wait">
              <motion.span
                key={courses.length}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                className="text-sm font-semibold text-slate"
              >
                {isLoading
                  ? "Loading…"
                  : `${courses.length} course${courses.length !== 1 ? "s" : ""}`}
              </motion.span>
            </AnimatePresence>

            <div className="flex items-center rounded-full border-2 border-navy bg-card p-1">
              <button
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                aria-pressed={viewMode === "grid"}
                className={cn(
                  "grid size-9 place-items-center rounded-full transition-colors",
                  viewMode === "grid"
                    ? "bg-navy text-white"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                aria-label="List view"
                aria-pressed={viewMode === "list"}
                className={cn(
                  "grid size-9 place-items-center rounded-full transition-colors",
                  viewMode === "list"
                    ? "bg-navy text-white"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>

            <SortDropdown value={sort} onChange={setSort} />
          </div>
        </div>

        {isLoading ? (
          <div
            className={cn(
              "grid gap-6",
              viewMode === "grid"
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-1 sm:grid-cols-2",
            )}
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <CourseCardSkeleton key={i} />
            ))}
          </div>
        ) : shown.length === 0 ? (
          <EmptyState onReset={reset} />
        ) : (
          <>
            <motion.div
              layout
              className={cn(
                "grid gap-6",
                viewMode === "grid"
                  ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  : "grid-cols-1 sm:grid-cols-2",
              )}
            >
              <AnimatePresence>
                {shown.map((c, i) => (
                  <CourseCardGrid key={c.id} c={c} index={i} />
                ))}
              </AnimatePresence>
            </motion.div>

            {hasMore && (
              <div className="flex justify-center pt-4">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setVisible((v) => v + 12)}
                  className="min-h-11 rounded-full border-2 border-navy bg-card px-8 font-display font-semibold shadow-btn btn-press"
                >
                  Load more courses
                </motion.button>
              </div>
            )}
          </>
        )}
      </main>

      {ready && !signedIn && <Footer />}
    </div>
  );

}
