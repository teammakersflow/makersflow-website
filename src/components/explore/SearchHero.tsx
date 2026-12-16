import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";

const EXAMPLES = ["Search Robotics...", "Search AI & ML...", "Search Arduino...", "Search IoT projects...", "Search Python..."];

export function SearchHero({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [placeholder, setPlaceholder] = useState(EXAMPLES[0]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let idx = 0, char = 0, phase: "typing" | "pausing" | "deleting" = "typing";
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const word = EXAMPLES[idx];
      if (phase === "typing") {
        setPlaceholder(word.slice(0, ++char));
        if (char >= word.length) { phase = "pausing"; timer = setTimeout(tick, 1400); return; }
        timer = setTimeout(tick, 55);
      } else if (phase === "pausing") { phase = "deleting"; timer = setTimeout(tick, 40); }
      else {
        setPlaceholder(word.slice(0, --char));
        if (char <= 0) { phase = "typing"; idx = (idx + 1) % EXAMPLES.length; timer = setTimeout(tick, 250); return; }
        timer = setTimeout(tick, 28);
      }
    };
    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="rounded-[24px] border-2 border-navy bg-mint px-6 py-10 text-center shadow-sticker dark:bg-card sm:px-10 sm:py-14">
      <p className="font-display text-sm font-semibold uppercase tracking-wider text-teal">Courses</p>
      <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-bold sm:text-5xl">Find your next build</h1>
      <p className="mx-auto mt-3 max-w-xl text-body-slate dark:text-muted-foreground">
        Project-based courses in robotics, AI, electronics, and beyond.
      </p>
      <div className="mx-auto mt-8 flex max-w-2xl items-center gap-3 rounded-full border-2 border-navy bg-card px-5 shadow-btn focus-within:ring-4 focus-within:ring-[#C9F5F2]">
        <Search className="size-5 shrink-0 text-slate" aria-hidden />
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label="Search courses"
          className="min-h-14 w-full bg-transparent text-base outline-none placeholder:text-slate sm:text-lg"
        />
        {value && (
          <button
            onClick={() => { onChange(""); inputRef.current?.focus(); }}
            aria-label="Clear search"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-cloud text-navy hover:bg-line"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
      <div className="mt-6 flex justify-center gap-8">
        <div><p className="font-display text-2xl font-bold">2k+</p><p className="text-sm text-slate">Students</p></div>
        <div><p className="font-display text-2xl font-bold">4.8★</p><p className="text-sm text-slate">Average rating</p></div>
      </div>
    </section>
  );
}
