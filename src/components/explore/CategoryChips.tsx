import { useEffect, useState } from "react";
import { fetchCategories, type Category } from "@/lib/explore-data";
import { cn } from "@/lib/utils";

const ICON: Record<string, string> = { All: "🌐", Robotics: "🤖", "AI & ML": "🧠", Electronics: "⚡", IoT: "📡", Programming: "💻" };

export function CategoryChips({ active, onChange }: { active: Category; onChange: (c: Category) => void }) {
  const [categories, setCategories] = useState<string[]>([]);
  useEffect(() => { fetchCategories().then(setCategories); }, []);
  if (categories.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
      {categories.map((cat) => {
        const on = cat === active;
        return (
          <button
            key={cat}
            onClick={() => onChange(cat)}
            aria-pressed={on}
            className={cn(
              "inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-navy px-4 font-display text-sm font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-teal",
              on ? "bg-navy text-white shadow-btn" : "bg-card text-foreground hover:bg-mint",
            )}
          >
            <span aria-hidden>{ICON[cat] ?? "📚"}</span>
            {cat}
          </button>
        );
      })}
    </div>
  );
}
