import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTASection() {
  return (
    <div className="rounded-[24px] border-2 border-navy bg-navy px-6 py-14 text-center sm:px-12">
      <h2 className="text-balance text-3xl font-bold text-white sm:text-4xl">Your next idea could be your best one yet.</h2>
      <p className="mx-auto mt-4 max-w-xl text-white/80">Learn something new. Build something real. Share what you create.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg"><Link to="/explore">Start building <ArrowRight aria-hidden /></Link></Button>
        <Button asChild size="lg" variant="secondary"><Link to="/explore">Explore courses</Link></Button>
      </div>
    </div>
  );
}

export { CTASection as CtaSection };
