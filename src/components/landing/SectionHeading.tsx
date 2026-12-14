import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow, title, subtitle, align = "left", action, className,
}: { eyebrow?: string; title: string; subtitle?: string; align?: "left" | "center"; action?: ReactNode; className?: string }) {
  return (
    <div className={cn(align === "center" ? "flex flex-col items-center text-center" : "grid grid-cols-1 items-end gap-4 md:grid-cols-[minmax(0,1fr)_auto]", className)}>
      <div className={cn("min-w-0", align === "center" && "max-w-2xl")}>
        {eyebrow ? <p className="mb-2 font-display text-sm font-semibold uppercase tracking-wider text-teal">{eyebrow}</p> : null}
        <h2 className="text-balance text-3xl font-bold sm:text-4xl">{title}</h2>
        {subtitle ? <p className="mt-3 max-w-3xl text-pretty text-lg text-body-slate dark:text-muted-foreground">{subtitle}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Section({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cn("py-16 md:py-24", className)}>
      <div className="mx-auto max-w-[1296px] px-6">{children}</div>
    </section>
  );
}
