import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { lazy, Suspense } from "react";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { ContinueLearning } from "@/components/dashboard/ContinueLearning";
import { Recommended } from "@/components/dashboard/Recommended";
import { StreakFlame } from "@/components/dashboard/StreakFlame";
import { Achievements } from "@/components/dashboard/Achievements";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { OnboardingModal } from "@/components/dashboard/OnboardingModal";
import { AnnouncementBanner } from "@/components/dashboard/AnnouncementBanner";

const WeeklyActivity = lazy(() =>
  import("@/components/dashboard/WeeklyActivity").then((m) => ({ default: m.WeeklyActivity })),
);
import { useRequireAuth } from "@/hooks/useRequireAuth";
import {
  fetchProfile,
  fetchStreak,
  fetchStats,
  fetchContinueLesson,
  fetchRecommended,
  fetchWeeklyActivity,
  fetchAchievements,
} from "@/lib/dashboard-data";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — MakersFlow" }] }),
  component: DashboardPage,
});

function greetingFor(d = new Date()) {
  const h = d.getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function DashboardPage() {
  const { user, loading } = useRequireAuth();
  const userId = user?.id ?? null;
  const enabled = !loading && !!userId;

  const profileQ = useQuery({
    queryKey: ["dashboard", "profile", userId],
    queryFn: () => fetchProfile(userId!),
    enabled: !!userId,
    staleTime: 60 * 1000,
  });
  const streakQ = useQuery({
    queryKey: ["dashboard", "streak", userId],
    queryFn: () => fetchStreak(userId!),
    enabled: !!userId,
    staleTime: 60 * 1000,
  });
  const statsQ = useQuery({
    queryKey: ["dashboard", "stats", userId],
    queryFn: () => fetchStats(userId!),
    enabled: !!userId,
    staleTime: 60 * 1000,
  });
  const continueQ = useQuery({
    queryKey: ["dashboard", "continue", userId],
    queryFn: () => fetchContinueLesson(userId!),
    enabled: !!userId,
    staleTime: 60 * 1000,
  });
  const recsQ = useQuery({
    queryKey: ["dashboard", "recommended"],
    queryFn: fetchRecommended,
    staleTime: 5 * 60 * 1000,
  });
  const weeklyQ = useQuery({
    queryKey: ["dashboard", "weekly", userId],
    queryFn: () => fetchWeeklyActivity(userId!),
    enabled: !!userId,
    staleTime: 60 * 1000,
  });

  const profile = profileQ.data ?? null;
  const stats = statsQ.data ?? {
    enrolled: 0,
    completed: 0,
    avgProgress: 0,
    totalHours: 0,
    formattedTime: "0m",
    timeUnit: "m" as const,
  };
  const streak = streakQ.data ?? { current_streak: 0, longest_streak: 0 };
  const continueLesson = continueQ.data ?? null;
  const weekly =
    weeklyQ.data ??
    Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return {
        day: d.toLocaleDateString("en-US", { weekday: "short" }),
        date: d.toLocaleDateString("en-CA"),
        count: 0,
        isToday: i === 6,
      };
    });
  const achievements = fetchAchievements(stats, streak);

  const firstName = (
    profile?.full_name ??
    user?.user_metadata?.full_name ??
    (user?.email ? user.email.split("@")[0] : "Maker")
  )
    .toString()
    .split(" ")[0];
  const greeting = greetingFor();

  if (loading || !user) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-line border-t-turquoise" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background md:flex-row">
      {/* One-time welcome modal — shown on first dashboard visit, never again */}
      <OnboardingModal />
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col pb-24 md:pb-0">
        <main className="mx-auto w-full max-w-[1296px] space-y-[32px] px-4 py-6 sm:px-6 lg:py-10">
          {/* Announcements written by the team in the admin */}
          <AnnouncementBanner />

          {/* ── Greeting ─────────────────────────────────────────────────── */}
          <motion.header
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <p className="text-sm font-semibold text-slate">
                {greeting}, {firstName}
              </p>
              <h1 className="mt-1 font-display text-4xl font-bold text-foreground sm:text-5xl">
                Ready to build?
              </h1>
            </div>
            <StreakFlame streak={streak.current_streak} />
          </motion.header>

          {/* ── Stats (4 cards) ─────────────────────────────────────────── */}
          <StatsCards stats={stats} />

          {/* ── Continue learning banner ─────────────────────────────────── */}
          <ContinueLearning lesson={continueLesson} />

          {/* ── Quick actions ────────────────────────────────────────────── */}
          <QuickActions />

          {/* ── Activity & badges ───────────────────────────────────────── */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Suspense
                fallback={
                  <div className="rounded-[20px] border-2 border-line bg-card p-6">
                    <div className="h-6 w-40 animate-pulse rounded bg-cloud" />
                    <div className="mt-4 h-[176px] w-full animate-pulse rounded-xl bg-cloud" />
                  </div>
                }
              >
                <WeeklyActivity data={weekly} />
              </Suspense>
            </div>
            <div className="lg:col-span-1">
              <Achievements items={achievements} />
            </div>
          </div>

          {/* ── Recommended section ─────────────────────────────────────── */}
          <Recommended courses={recsQ.data ?? []} loading={recsQ.isLoading} />
        </main>
      </div>
    </div>
  );
}