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
  { icon: Lightbulb, title: "Curiosity first", text: "Every build starts with a question.", bg: "bg-butter", ink: "text-butter-ink" },
  { icon: Wrench, title: "Learn by building", text: "We learn by doing, not just by reading.", bg: "bg-peach", ink: "text-peach-ink" },
  { icon: Users, title: "Grow together", text: "We learn and grow big as a group, all together.", bg: "bg-mint", ink: "text-mint-ink" },
];

const FAQ = [
  { q: "Do courses come with a kit?", a: "Some courses include a hands-on kit. You can add it to your cart from the course page." },
  { q: "What is the FLOW Bus?", a: "The FLOW Bus is Edodwaja's lab on wheels: 'Wheels of Wisdom, where education meets innovation.' To bring it to your school, get in touch with us." },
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
            MakersFlow is the hands-on learning platform by Edodwaja &ndash; The Real Education. We help students understand, learn and build technology.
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
            <p className="mt-4 text-body-slate dark:text-muted-foreground">We&apos;re a young team from different technical and management backgrounds. We bring different experiences, perspectives and working styles, but we share one goal: to learn and grow big as a group, all together. That goal became Edodwaja &ndash; The Real Education, and MakersFlow is how we bring it to students.</p>
          </div>
          <div>
            <h2 className="text-3xl font-bold">Our mission</h2>
            <p className="mt-4 text-body-slate dark:text-muted-foreground">To make hands-on learning accessible to every student, and guide them through the whole journey of understanding and building technology. Teaching is also how we keep learning ourselves.</p>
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
