import { motion } from "framer-motion";
import { Flame } from "lucide-react";

/* MakersFlow redesign 2026 — streak pill (butter tint). */
export function StreakFlame({ streak }: { streak: number }) {
  return (
    <motion.span
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 240, damping: 18, delay: 0.1 }}
      className="inline-flex w-fit items-center gap-2 rounded-full border-2 border-navy bg-butter px-4 py-2 text-butter-ink dark:border-line"
      title={`${streak}-day streak`}
    >
      <Flame className="h-5 w-5 fill-sunshine text-butter-ink" aria-hidden />
      <span className="font-display text-lg font-semibold tabular-nums">{streak}</span>
      <span className="text-sm font-semibold">day streak</span>
    </motion.span>
  );
}