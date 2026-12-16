import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeading } from "@/components/landing/SectionHeading";
import { CourseCardGrid } from "@/components/explore/CourseCardGrid";
import type { CourseCard as SupabaseCourse } from "@/lib/landing-data";

export function StepsProjectsSection({ projectCourses = [] }: { projectCourses?: SupabaseCourse[] }) {
  if (projectCourses.length === 0) return null;
  return (
    <Section>
      <SectionHeading
        eyebrow="Projects"
        title="Learn by building."
        subtitle="Hands-on hardware and software projects you can start today."
        action={<Button asChild variant="secondary"><Link to="/explore">Explore all projects <ArrowRight aria-hidden /></Link></Button>}
      />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {projectCourses.slice(0, 4).map((c, i) => <CourseCardGrid key={c.id} c={c} index={i} />)}
      </div>
    </Section>
  );
}
