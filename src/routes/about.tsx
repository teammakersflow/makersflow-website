import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { Mail, Phone, Lightbulb, Wrench, Users } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "About Us | MakersFlow" }] }),
  component: AboutPage,
});

const VALUES = [
  { icon: Lightbulb, title: "Curiosity first", text: "[One line on asking questions and exploring]", bg: "bg-butter", ink: "text-butter-ink" },
  { icon: Wrench, title: "Learn by building", text: "[One line on hands-on kits and real projects]", bg: "bg-peach", ink: "text-peach-ink" },
  { icon: Users, title: "Grow together", text: "[One line on the community and mentors]", bg: "bg-mint", ink: "text-mint-ink" },
];

const TEAM = [
  { name: "[Name]", role: "[Role]" },
  { name: "[Name]", role: "[Role]" },
  { name: "[Name]", role: "[Role]" },
  { name: "[Name]", role: "[Role]" },
];

const FAQ = [
  { q: "Who are MakersFlow courses for?", a: "[Age range and who the courses suit]" },
  { q: "Do courses come with a kit?", a: "Some courses include a hands-on kit. You can add it to your cart from the course page. [Add delivery details]" },
  { q: "What is the FLOW Bus?", a: "[Short description of the FLOW Bus and how to book it]" },
  { q: "How do I get help with a course?", a: "Write to us at contact@edodwaja.com or call us, and our team will get back to you." },
];

function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-[1296px] px-6 pb-28 md:pb-20">
        {/* Hero */}
        <section className="py-14 text-center md:py-20">
          <p className="font-display text-sm font-semibold uppercase tracking-wider text-teal">About MakersFlow</p>
          <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-bold md:text-5xl">
            Where Curiosity Meets Creativity, Learning and Innovation.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-body-slate dark:text-muted-foreground">
            [Two lines on what MakersFlow is and who it is for]
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <div className="sticker px-6 py-4">
              <p className="font-display text-3xl font-bold">2k+</p>
              <p className="text-sm text-slate">Students</p>
            </div>
            <div className="sticker px-6 py-4">
              <p className="font-display text-3xl font-bold">4.8★</p>
              <p className="text-sm text-slate">Average rating</p>
            </div>
          </div>
        </section>

        {/* Story */}
        <section className="sticker grid gap-8 p-8 md:grid-cols-2 md:p-12">
          <div>
            <h2 className="text-3xl font-bold">Our story</h2>
            <p className="mt-4 text-body-slate dark:text-muted-foreground">[How and why MakersFlow started]</p>
          </div>
          <div>
            <h2 className="text-3xl font-bold">Our mission</h2>
            <p className="mt-4 text-body-slate dark:text-muted-foreground">[What MakersFlow wants every student to be able to do]</p>
          </div>
        </section>

        {/* Values */}
        <section className="py-16">
          <h2 className="text-center text-3xl font-bold">What we believe</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {VALUES.map((v) => (
              <div key={v.title} className="sticker sticker-hover p-6">
                <div className={`grid size-12 place-items-center rounded-2xl border-2 border-navy ${v.bg} ${v.ink}`}>
                  <v.icon className="size-6" aria-hidden />
                </div>
                <h3 className="mt-4 text-xl font-bold">{v.title}</h3>
                <p className="mt-2 text-body-slate dark:text-muted-foreground">{v.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Team */}
        <section className="pb-16">
          <h2 className="text-center text-3xl font-bold">Meet the team</h2>
          <div className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-4">
            {TEAM.map((m, i) => (
              <div key={i} className="sticker p-6 text-center">
                <div className="mx-auto grid size-20 place-items-center rounded-full border-2 border-navy bg-ice font-display text-2xl font-bold text-ice-ink">?</div>
                <p className="mt-4 font-display text-lg font-semibold">{m.name}</p>
                <p className="text-sm text-slate">{m.role}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-3xl pb-16">
          <h2 className="text-center text-3xl font-bold">Questions people ask</h2>
          <div className="mt-8 space-y-4">
            {FAQ.map((f) => (
              <details key={f.q} className="sticker group p-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg font-display text-lg font-semibold focus-visible:outline-3 focus-visible:outline-teal">
                  {f.q}
                  <span aria-hidden className="text-2xl transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-body-slate dark:text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section className="rounded-[24px] border-2 border-navy bg-navy p-8 text-white md:p-12">
          <h2 className="text-3xl font-bold text-white">Get in touch</h2>
          <div className="mt-6 flex flex-col gap-4 md:flex-row md:gap-10">
            <a href="mailto:contact@edodwaja.com" className="flex items-center gap-3 hover:text-turquoise">
              <Mail className="size-5" aria-hidden /> contact@edodwaja.com
            </a>
            <p className="flex items-center gap-3">
              <Phone className="size-5" aria-hidden /> 8309589858, 9010388921
            </p>
          </div>
          <Button asChild className="mt-8">
            <Link to="/contact">Send us a message</Link>
          </Button>
        </section>
      </main>
      <Footer />
    </div>
  );
}
