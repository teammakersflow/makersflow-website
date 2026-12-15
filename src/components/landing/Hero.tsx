import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import TextType from "@/components/TextType";

const strip = ["Robotics", "AI", "IoT", "Electronics", "Coding", "3D Design"];

function Robot() {
  const reduce = useReducedMotion();
  return (
    <motion.svg viewBox="0 0 240 260" className="mx-auto w-full max-w-[340px]" role="img" aria-label="A friendly robot waving"
      animate={reduce ? undefined : { y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
      <g stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <line x1="120" y1="18" x2="120" y2="44" /><circle cx="120" cy="14" r="8" fill="#FFC93C" />
        <rect x="54" y="44" width="132" height="96" rx="24" fill="#51E4DE" />
        <rect x="74" y="66" width="92" height="50" rx="14" fill="#fff" />
        <circle cx="100" cy="91" r="9" fill="#0F172A" /><circle cx="140" cy="91" r="9" fill="#0F172A" />
        <path d="M108 124 q12 8 24 0" fill="none" />
        <rect x="74" y="150" width="92" height="76" rx="18" fill="#FF6B2C" />
        <circle cx="120" cy="188" r="12" fill="#FFF4D6" />
        <path d="M74 170 l-30 -26" /><circle cx="40" cy="140" r="9" fill="#FFC93C" />
        <path d="M166 170 l26 22" /><circle cx="196" cy="196" r="9" fill="#FFC93C" />
        <rect x="88" y="226" width="22" height="22" rx="6" fill="#0F172A" /><rect x="130" y="226" width="22" height="22" rx="6" fill="#0F172A" />
      </g>
    </motion.svg>
  );
}

export function Hero() {
  return (
    <section>
      <div className="mx-auto grid max-w-[1296px] items-center gap-12 px-6 py-14 md:py-20 lg:grid-cols-2">
        <div className="min-w-0">
          <p className="inline-flex rounded-full border-2 border-navy bg-mint px-3 py-1 text-sm font-semibold text-mint-ink">Hands-on maker ecosystem</p>
          <h1 className="mt-5 text-balance text-[40px] font-bold leading-[1.05] md:text-[64px]">
            Don&apos;t just learn technology.
            <span className="mt-2 block min-h-[1.15em]">
            <TextType text={["Build it.", "Master AI.", "Innovate.", "Create."]} as="span"
              className="inline-block rounded-2xl bg-turquoise px-2 text-navy dark:bg-[#2BA8A2]" typingSpeed={70} deletingSpeed={40} pauseDuration={2500} /></span>
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-lg text-body-slate dark:text-muted-foreground">
            Learn robotics, AI, electronics, IoT, coding and emerging technologies through practical courses, real-world projects and the hardware you need to build them.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/explore">Start learning <ArrowRight aria-hidden /></Link></Button>
            <Button asChild size="lg" variant="secondary"><Link to="/explore">Explore projects</Link></Button>
          </div>
          <ul className="mt-8 flex flex-wrap gap-2">
            {strip.map((s) => <li key={s} className="rounded-full border-2 border-line px-3 py-1 text-sm font-semibold text-slate">{s}</li>)}
          </ul>
        </div>
        <div className="rounded-[24px] border-2 border-navy bg-mint p-8 shadow-sticker dark:bg-card"><Robot /></div>
      </div>
    </section>
  );
}
