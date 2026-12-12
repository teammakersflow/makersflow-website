import { cn } from "@/lib/utils";

export type TabKey = "overview" | "curriculum" | "reviews" | "instructor";
const TABS: { key: TabKey; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "curriculum", label: "Curriculum" },
  { key: "reviews", label: "Reviews" },
  { key: "instructor", label: "Instructor" },
];

export function CourseTabs({ active, onChange }: { active: TabKey; onChange: (t: TabKey) => void }) {
  return (
    <div role="tablist" aria-label="Course sections" className="flex gap-2 overflow-x-auto pb-1">
      {TABS.map((t) => {
        const on = active === t.key;
        return (
          <button
            key={t.key}
            role="tab"
            aria-selected={on}
            onClick={() => onChange(t.key)}
            className={cn(
              "min-h-11 shrink-0 rounded-full border-2 px-5 font-display text-sm font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-teal",
              on ? "border-navy bg-turquoise text-navy shadow-btn" : "border-transparent text-slate hover:border-navy hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
