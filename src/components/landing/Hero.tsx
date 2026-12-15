import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import TextType from "@/components/TextType";

const strip = ["Robotics", "AI", "IoT", "Electronics", "Coding", "3D Design"];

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
        <img src="/photos/flow-bus.jpg" alt="The FLOW Bus, MakersFlow's futuristic lab on wheels" width={1600} height={1067} fetchPriority="high" className="aspect-[4/3] w-full rounded-[24px] border-2 border-navy object-cover shadow-sticker" />
      </div>
    </section>
  );
}
