import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Icon } from "./icon";

export type Technology = { slug: string; name: string; description: string; icon: string; cta: string };

const TINT: Record<string, string> = {
  robotics: "bg-peach text-peach-ink", "ai-ml": "bg-sprout text-sprout-ink", iot: "bg-mint text-mint-ink",
  electronics: "bg-butter text-butter-ink", programming: "bg-ice text-ice-ink", "3d-design": "bg-blush text-blush-ink",
};

export function TechnologyCard({ technology }: { technology: Technology }) {
  return (
    <article className="sticker sticker-hover group relative p-6">
      <span className={`grid size-12 place-items-center rounded-2xl border-2 border-navy transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 ${TINT[technology.slug] ?? "bg-mint text-mint-ink"}`}>
        <Icon name={technology.icon} className="size-6" />
      </span>
      <h3 className="mt-5 text-xl font-semibold">{technology.name}</h3>
      <p className="mt-2 text-body-slate dark:text-muted-foreground">{technology.description}</p>
      <Link to="/explore" className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-display font-semibold text-teal after:absolute after:inset-0 after:content-['']">
        {technology.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
      </Link>
    </article>
  );
}
