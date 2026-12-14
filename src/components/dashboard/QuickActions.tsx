import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { Compass, LineChart, ShoppingBag, GraduationCap } from "lucide-react";

/* MakersFlow redesign 2026 — quick links as tinted tiles. */
const ACTIONS = [
  {
    label: "Find a course",
    icon: Compass,
    to: "/explore",
    tint: "bg-mint text-mint-ink",
    desc: "Browse all courses",
  },
  {
    label: "My courses",
    icon: GraduationCap,
    to: "/my-learning",
    tint: "bg-ice text-ice-ink",
    desc: "Pick up where you left off",
  },
  {
    label: "Progress",
    icon: LineChart,
    to: "/progress",
    tint: "bg-sprout text-sprout-ink",
    desc: "Stats and certificates",
  },
  {
    label: "Kits",
    icon: ShoppingBag,
    to: "/store",
    tint: "bg-peach text-peach-ink",
    desc: "Parts for your projects",
  },
];

export function QuickActions() {
  return (
    <section>
      <h2 className="mb-4 font-display text-2xl font-semibold text-foreground">Quick links</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {ACTIONS.map((a, i) => {
          const Icon = a.icon;
          return (
            <motion.div
              key={a.to}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
            >
              <Link
                to={a.to}
                className="focus-ring sticker-hover flex h-full flex-col gap-3 rounded-[20px] border-2 border-navy bg-card p-4 shadow-sticker dark:border-line"
              >
                <span className={`grid h-11 w-11 place-items-center rounded-xl ${a.tint}`}>
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  <span className="block font-display text-lg font-semibold text-foreground">
                    {a.label}
                  </span>
                  <span className="block text-sm text-slate">{a.desc}</span>
                </span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}