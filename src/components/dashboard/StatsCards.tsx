import { motion } from "framer-motion";
import { BookOpen, CheckCircle2, TrendingUp, Clock } from "lucide-react";
import CountUp from "@/components/CountUp";
import type { DashboardStats } from "@/lib/dashboard-data";

/* MakersFlow redesign 2026 — four stat tiles: white, soft border,
   tinted icon, big Fredoka number that counts up once. */

const CARDS = [
  {
    key: "enrolled" as const,
    label: "Courses enrolled",
    icon: BookOpen,
    suffix: "",
    tint: "bg-mint text-mint-ink",
  },
  {
    key: "completed" as const,
    label: "Completed",
    icon: CheckCircle2,
    suffix: "",
    tint: "bg-sprout text-sprout-ink",
  },
  {
    key: "avgProgress" as const,
    label: "Average progress",
    icon: TrendingUp,
    suffix: "%",
    tint: "bg-butter text-butter-ink",
  },
  {
    key: "totalHours" as const,
    label: "Hours learned",
    icon: Clock,
    suffix: "h",
    tint: "bg-ice text-ice-ink",
  },
];

export function StatsCards({ stats }: { stats: DashboardStats }) {
  const isMins = stats.timeUnit === "m";
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {CARDS.map((c, i) => {
        const isTimeCard = c.key === "totalHours";
        const label = isTimeCard ? (isMins ? "Minutes learned" : "Hours learned") : c.label;
        const suffix = isTimeCard ? (stats.timeUnit ?? "h") : c.suffix;
        const Icon = c.icon;
        return (
          <motion.div
            key={c.key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-3 rounded-[20px] border-2 border-line bg-card p-5"
          >
            <span className={`grid h-10 w-10 place-items-center rounded-xl ${c.tint}`}>
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            <p className="font-display text-4xl font-bold leading-none tabular-nums text-foreground">
              <CountUp to={stats[c.key]} duration={1.6} />
              <span className="text-xl font-semibold text-slate">{suffix}</span>
            </p>
            <p className="text-sm font-medium text-slate">{label}</p>
          </motion.div>
        );
      })}
    </div>
  );
}