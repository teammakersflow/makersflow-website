import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Icon } from "./icon";

export type Challenge = { slug: string; title: string; description: string; icon: string; link?: string };

export function ChallengeCard({ challenge }: { challenge: Challenge }) {
  const to = challenge.link ?? (challenge.slug.includes("30-day") ? "/challenges/30-day" : "/challenges/innovation");
  return (
    <article className="sticker sticker-hover group relative p-6">
      <span className="grid size-12 place-items-center rounded-2xl border-2 border-navy bg-peach text-peach-ink transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
        <Icon name={challenge.icon} className="size-6" />
      </span>
      <h3 className="mt-5 text-xl font-semibold">{challenge.title}</h3>
      <p className="mt-2 text-body-slate dark:text-muted-foreground">{challenge.description}</p>
      <Link to={to} className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-display font-semibold text-teal after:absolute after:inset-0 after:content-['']">
        Join challenge <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
      </Link>
    </article>
  );
}
