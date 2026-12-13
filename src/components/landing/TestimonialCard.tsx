import { Quote } from "lucide-react";

export type Testimonial = { quote: string; name: string; role: string };

// Placeholders until real, approved quotes are available. Never invent quotes.
const defaultTestimonials: Testimonial[] = [
  { quote: "[Real quote from a student, with permission]", name: "[Name]", role: "[Class / City]" },
  { quote: "[Real quote from an educator, with permission]", name: "[Name]", role: "[School]" },
  { quote: "[Real quote from a parent, with permission]", name: "[Name]", role: "[City]" },
];

export function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <figure className="sticker p-6">
      <span className="grid size-10 place-items-center rounded-full border-2 border-navy bg-butter text-butter-ink"><Quote className="size-5" aria-hidden /></span>
      <blockquote className="mt-4 text-body-slate dark:text-muted-foreground">{testimonial.quote}</blockquote>
      <figcaption className="mt-4 font-display font-semibold">{testimonial.name}, <span className="font-sans font-normal text-slate">{testimonial.role}</span></figcaption>
    </figure>
  );
}

export function TestimonialGrid({ testimonials = defaultTestimonials }: { testimonials?: Testimonial[] }) {
  if (!testimonials?.length) return null;
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {testimonials.map((t, i) => <TestimonialCard key={i} testimonial={t} />)}
    </div>
  );
}
