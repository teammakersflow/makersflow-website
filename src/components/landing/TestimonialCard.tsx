import { Quote } from "lucide-react";

export type Testimonial = { quote: string; name: string; role: string };

// Real quotes from Edodwaja students. Photos left out on purpose.
const defaultTestimonials: Testimonial[] = [
  { quote: "The Arduino course was awesome. I wish you conduct many courses in future. Thank you!", name: "Navya", role: "10th grade" },
  { quote: "I've enhanced my understanding of robotics. Grateful for this valuable learning opportunity.", name: "Sruthi", role: "9th grade" },
  { quote: "I have learned so much about Arduino and had a great time learning it. I gained more knowledge while doing assignments.", name: "Ranjith", role: "Student" },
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
