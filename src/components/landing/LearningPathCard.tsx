import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export type LearningPath = { slug: string; step: string; title: string; description: string; cta: string };

export function LearningPathCard({ path }: { path: LearningPath }) {
  return (
    <article className="sticker sticker-hover group relative flex flex-col p-6">
      <span className="inline-flex w-fit rounded-full border-2 border-navy bg-sunshine px-3 py-0.5 font-display text-sm font-bold text-navy">{path.step}</span>
      <div className="mt-4 h-2 w-full rounded-full border-2 border-navy bg-cloud" aria-hidden>
        <div className="h-full rounded-full bg-turquoise" style={{ width: `${Number(path.step) * 25}%` }} />
      </div>
      <h3 className="mt-5 text-xl font-semibold">{path.title}</h3>
      <p className="mt-2 flex-1 text-body-slate dark:text-muted-foreground">{path.description}</p>
      <Link to="/explore" className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-display font-semibold text-teal after:absolute after:inset-0 after:content-['']">
        {path.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
      </Link>
    </article>
  );
}
