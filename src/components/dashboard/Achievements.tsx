import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import type { Achievement } from "@/lib/dashboard-data";

/* MakersFlow redesign 2026 — badges: unlocked on a butter tint,
   locked ones dashed with a lock and their name still readable. */
export function Achievements({ items }: { items: Achievement[] }) {
  const unlocked = items.filter((a) => a.unlocked).length;
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="h-full rounded-[20px] border-2 border-line bg-card p-5"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold text-foreground">Badges</h2>
        <span className="rounded-full bg-butter px-3 py-1.5 text-sm font-semibold text-butter-ink">
          {unlocked} of {items.length}
        </span>
      </div>

      <ul className="grid grid-cols-3 gap-3">
        {items.map((a, i) => (
          <motion.li
            key={a.id}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
            title={a.description}
            className={
              a.unlocked
                ? "flex flex-col items-center gap-1.5 rounded-[16px] border-2 border-navy bg-butter p-3 text-center dark:border-line"
                : "flex flex-col items-center gap-1.5 rounded-[16px] border-2 border-dashed border-line p-3 text-center"
            }
          >
            <span
              className={`text-2xl leading-none ${a.unlocked ? "" : "opacity-40 grayscale"}`}
              aria-hidden
            >
              {a.icon}
            </span>
            <span
              className={`text-xs font-semibold leading-tight ${a.unlocked ? "text-butter-ink" : "text-slate"}`}
            >
              {a.label}
            </span>
            {!a.unlocked && (
              <span className="inline-flex items-center gap-1 text-[11px] text-slate">
                <Lock className="h-3 w-3" aria-hidden /> Locked
              </span>
            )}
          </motion.li>
        ))}
      </ul>
    </motion.section>
  );
}