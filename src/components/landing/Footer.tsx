import { Link } from "@tanstack/react-router";
import { Instagram, Linkedin, Youtube } from "lucide-react";

const COLUMNS = [
  { title: "Learn", links: [
    { to: "/explore", label: "Courses" },
    { to: "/community", label: "Community" },
    { to: "/challenges/30-day", label: "30-day challenge" },
    { to: "/challenges/innovation", label: "Innovation challenge" },
  ] },
  { title: "Shop", links: [
    { to: "/store", label: "Kits" },
    { to: "/dashboard", label: "My orders" },
  ] },
  { title: "MakersFlow", links: [
    { to: "/contact", label: "About us" },
    { to: "/contact", label: "Contact" },
    { to: "/contact", label: "Book the Lab on Wheels" },
  ] },
] as const;

// Fill in the real profile URLs. An icon shows only when its URL is set.
const SOCIAL = [
  { label: "Instagram", url: "", Icon: Instagram },
  { label: "YouTube", url: "", Icon: Youtube },
  { label: "LinkedIn", url: "", Icon: Linkedin },
].filter((s) => s.url);

export function Footer() {
  return (
    <footer className="relative mt-24 bg-navy text-white pb-28 md:pb-0">
      <svg aria-hidden="true" viewBox="0 0 1440 40" preserveAspectRatio="none" className="absolute -top-[39px] left-0 h-10 w-full text-navy">
        <path fill="currentColor" d="M0 40V22c120-20 240-20 360 0s240 20 360 0 240-20 360 0 240 20 360 0v18z" />
      </svg>
      <div className="mx-auto grid max-w-[1296px] gap-10 px-6 py-14 md:grid-cols-[1.4fr_repeat(3,minmax(0,1fr))]">
        <div className="max-w-sm">
          <img src="/makersflow-logo-light.png" alt="MakersFlow" width={442} height={339} style={{ height: 40, width: "auto", maxWidth: "none" }} />
          <p className="mt-4 text-[15px] leading-relaxed text-white/80">Where Curiosity Meets Creativity, Learning and Innovation.</p>
        </div>
        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="font-display text-lg font-semibold text-turquoise">{col.title}</h2>
            <ul className="mt-3 space-y-1">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="inline-flex min-h-11 items-center rounded-md text-[15px] text-white/85 hover:text-turquoise focus-ring">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-[1296px] flex-wrap items-center justify-between gap-4 px-6 py-5 text-[13px] text-white/70">
          <p>© {new Date().getFullYear()} MakersFlow. All rights reserved.</p>
          {SOCIAL.length > 0 && (
            <ul className="flex gap-2">
              {SOCIAL.map(({ label, url, Icon }) => (
                <li key={label}>
                  <a href={url} target="_blank" rel="noreferrer" aria-label={label} className="grid size-11 place-items-center rounded-full border-2 border-white/30 hover:border-turquoise hover:text-turquoise focus-ring">
                    <Icon className="size-5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
