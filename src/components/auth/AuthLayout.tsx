import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

function Robot() {
  return (
    <svg viewBox="0 0 200 220" className="h-auto w-full max-w-[240px] animate-[float_4s_ease-in-out_infinite]" aria-hidden="true">
      <g stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <line x1="100" y1="22" x2="100" y2="44" /><circle cx="100" cy="18" r="8" fill="#FF6B2C" />
        <rect x="40" y="44" width="120" height="86" rx="22" fill="#FFFFFF" />
        <rect x="58" y="62" width="84" height="46" rx="14" fill="#0F172A" />
        <circle cx="82" cy="85" r="9" fill="#51E4DE" /><circle cx="118" cy="85" r="9" fill="#51E4DE" />
        <rect x="58" y="138" width="84" height="56" rx="16" fill="#51E4DE" />
        <rect x="86" y="154" width="28" height="12" rx="6" fill="#FFC93C" />
        <rect x="24" y="146" width="26" height="40" rx="12" fill="#FFFFFF" /><rect x="150" y="146" width="26" height="40" rx="12" fill="#FFFFFF" />
        <rect x="70" y="194" width="22" height="20" rx="6" fill="#0F172A" /><rect x="108" y="194" width="22" height="20" rx="6" fill="#0F172A" />
      </g>
    </svg>
  );
}

export function AuthLayout({
  routeKey,
  title,
  subtitle,
  children,
}: {
  routeKey: string;
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-screen grid-rows-[auto_1fr] bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-none">
      <style>{"@keyframes float{50%{transform:translateY(-10px)}}"}</style>
      <aside className="relative flex flex-col justify-between gap-8 overflow-hidden bg-navy px-6 py-6 text-white lg:px-14 lg:py-12">
        <Link to="/" aria-label="MakersFlow home" className="w-fit rounded-lg focus-ring">
          <img src="/makersflow-logo-light.png" alt="" width={442} height={339} style={{ height: 40, width: "auto", maxWidth: "none" }} />
        </Link>
        <div className="hidden lg:flex flex-1 items-center justify-center">
          <div className="grid size-[340px] place-items-center rounded-full bg-turquoise/15"><Robot /></div>
        </div>
        <div className="hidden lg:block">
          <p className="font-display text-[40px] font-bold leading-[1.1]">Build the future, one project at a time.</p>
          <p className="mt-3 max-w-md text-white/80">Where Curiosity Meets Creativity, Learning and Innovation.</p>
          <dl className="mt-8 flex gap-10">
            <div><dt className="text-sm text-white/70">Students</dt><dd className="font-display text-3xl font-bold text-turquoise">2k+</dd></div>
            <div><dt className="text-sm text-white/70">Average rating</dt><dd className="font-display text-3xl font-bold text-sunshine">4.8★</dd></div>
          </dl>
        </div>
      </aside>
      <main className="flex items-start justify-center px-4 py-10 sm:px-6 lg:items-center lg:py-12">
        <div key={routeKey} className="sticker w-full max-w-[480px] bg-card p-6 sm:p-10 animate-in fade-in slide-in-from-right-4 duration-300">
          <h1 className="font-display text-[34px] font-bold leading-[1.1] sm:text-[44px]">{title}</h1>
          <div className="mt-2 text-[15px] text-slate [&_a]:font-semibold [&_a]:text-teal">{subtitle}</div>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
