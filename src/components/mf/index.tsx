import * as React from "react";
import { cn } from "@/lib/utils";

/** Sticker card: 2px navy border, 20px corners, 4px offset shadow. */
export function Sticker({ className, hover = false, as: Tag = "div", ...props }:
  React.HTMLAttributes<HTMLElement> & { hover?: boolean; as?: React.ElementType }) {
  return <Tag className={cn("sticker bg-card text-card-foreground", hover && "sticker-hover", className)} {...props} />;
}

export type Tint = "mint" | "peach" | "butter" | "ice" | "blush" | "sprout" | "line";
const tintClass: Record<Tint, string> = {
  mint: "bg-mint text-mint-ink",
  peach: "bg-peach text-peach-ink",
  butter: "bg-butter text-butter-ink",
  ice: "bg-ice text-ice-ink",
  blush: "bg-blush text-blush-ink",
  sprout: "bg-sprout text-sprout-ink",
  line: "bg-line text-slate",
};

/** Status / category badge. Always has words, never colour alone. */
export function Chip({ tint = "mint", className, ...props }: React.HTMLAttributes<HTMLSpanElement> & { tint?: Tint }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-3 py-1 text-[13px] font-semibold leading-none", tintClass[tint], className)} {...props} />;
}

/** Filter chip: white with navy border; selected = navy with white text. */
export function FilterChip({ selected, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button type="button" aria-pressed={!!selected}
      className={cn("min-h-11 shrink-0 rounded-full border-2 border-navy px-4 text-sm font-semibold focus-ring transition-colors duration-150",
        selected ? "bg-navy text-white dark:bg-turquoise dark:text-navy" : "bg-card text-foreground hover:bg-cloud", className)} {...props} />
  );
}

/** Label above, input, helper or error below. */
export function Field({ label, helper, error, id, className, ...props }:
  React.InputHTMLAttributes<HTMLInputElement> & { label: string; helper?: string; error?: string }) {
  const autoId = React.useId(); const fid = id ?? autoId;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={fid} className="text-sm font-semibold">{label}</label>
      <input id={fid} aria-invalid={!!error} aria-describedby={helper || error ? fid + "-help" : undefined}
        className={cn("min-h-12 w-full rounded-xl border-2 border-line bg-card px-4 text-base text-foreground placeholder:text-slate input-ring",
          error && "border-peach-ink")} {...props} />
      {(helper || error) && <p id={fid + "-help"} className={cn("text-[13px]", error ? "text-peach-ink font-semibold" : "text-slate")}>{error ?? helper}</p>}
    </div>
  );
}

/** White stat tile with soft border and big Fredoka number. */
export function StatTile({ value, label, className }: { value: React.ReactNode; label: string; className?: string }) {
  return (
    <div className={cn("rounded-[20px] border-2 border-line bg-card p-5", className)}>
      <div className="font-display text-4xl font-bold leading-none">{value}</div>
      <div className="mt-2 text-sm font-medium text-slate">{label}</div>
    </div>
  );
}

/** Small uppercase section label (the only ALL CAPS allowed). */
export function Overline({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-xs font-semibold uppercase tracking-[0.08em] text-teal", className)} {...props} />;
}
