import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageSquare, Award, Compass, Users, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { apiClient } from "@/lib/auth/apiClient";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Community | MakersFlow" },
      { name: "description", content: "The MakersFlow community is coming soon. Join the waitlist to share projects, ask questions and build with other students." },
    ],
  }),
  component: CommunityPage,
});

const FEATURES = [
  { icon: MessageSquare, title: "Discussion forums", text: "Stuck on Arduino code or a wiring issue? Ask questions and troubleshoot with other makers.", tint: "bg-ice text-ice-ink" },
  { icon: Award, title: "Project showcases", text: "Built a robot, an IoT weather station or an AI chatbot? Share photos, videos and code.", tint: "bg-blush text-blush-ink" },
  { icon: Compass, title: "Build groups", text: "Team up with students at your school or nearby, work through courses together and prepare for competitions.", tint: "bg-sprout text-sprout-ink" },
];

function CommunityPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [joined, setJoined] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim()) return setError("Enter your email address");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Enter a valid email address, like name@example.com");
    setSubmitting(true);
    try {
      await apiClient.post("/waitlist", { email: email.trim().toLowerCase() });
      toast.success("You're on the community waitlist!");
      setEmail("");
      setJoined(true);
    } catch (err: any) {
      if (err?.status === 409) {
        toast.info("You're already on the waitlist.");
        setEmail("");
        setJoined(true);
      } else {
        toast.error("Couldn't join the waitlist. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-[1296px] px-6 pb-28 md:pb-24">
        {/* Hero */}
        <section className="py-14 text-center md:py-20">
          <div className="mx-auto grid h-[64px] w-[64px] place-items-center rounded-2xl border-2 border-navy bg-blush text-blush-ink shadow-btn">
            <Users size={32} aria-hidden />
          </div>
          <p className="mt-6 inline-block rounded-full border-2 border-navy bg-butter px-3 py-1 text-sm font-semibold text-butter-ink">Coming soon</p>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-bold md:text-6xl">The MakersFlow community</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-body-slate dark:text-muted-foreground">
            A place for student builders across India to share projects, ask questions and build together. Join the waitlist to get an early invite.
          </p>
        </section>

        {/* What's coming */}
        <section aria-labelledby="coming">
          <h2 id="coming" className="text-center text-3xl font-bold">What's coming</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {FEATURES.map((f) => (
              <article key={f.title} className="sticker sticker-hover group p-6">
                <span className={`grid size-12 place-items-center rounded-2xl border-2 border-navy transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 ${f.tint}`}>
                  <f.icon className="size-6" aria-hidden />
                </span>
                <h3 className="mt-5 text-xl font-semibold">{f.title}</h3>
                <p className="mt-2 text-body-slate dark:text-muted-foreground">{f.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Waitlist */}
        <section className="mx-auto mt-[64px] max-w-2xl">
          <div className="rounded-[24px] border-2 border-navy bg-mint p-6 text-center shadow-sticker dark:bg-card sm:p-10">
            <h2 className="text-3xl font-bold">Join the waitlist</h2>
            <p className="mx-auto mt-3 max-w-md text-body-slate dark:text-muted-foreground">
              We'll email you an early access invite as soon as the community opens.
            </p>
            {joined ? (
              <p role="status" className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full border-2 border-navy bg-sprout px-4 py-2 font-semibold text-sprout-ink">
                <CheckCircle2 className="size-5" aria-hidden /> You're on the list. See you soon!
              </p>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mx-auto mt-6 flex max-w-md flex-col gap-3 text-left sm:flex-row sm:items-start">
                <div className="flex-1">
                  <label htmlFor="waitlist-email" className="mb-1.5 block text-sm font-semibold">Email address</label>
                  <input
                    id="waitlist-email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@example.com"
                    value={email}
                    aria-invalid={!!error}
                    aria-describedby={error ? "waitlist-error" : undefined}
                    onChange={(e) => { setEmail(e.target.value); if (error) setError(""); }}
                    className={`w-full rounded-xl border-2 bg-card px-4 py-3 text-base outline-none focus:border-navy focus:ring-4 focus:ring-[#C9F5F2] ${error ? "border-peach-ink" : "border-line"}`}
                  />
                  {error && <p id="waitlist-error" role="alert" className="mt-1.5 text-sm font-semibold text-peach-ink">{error}</p>}
                </div>
                <Button type="submit" disabled={submitting} className="sm:mt-7">{submitting ? "Joining…" : "Notify me"}</Button>
              </form>
            )}
          </div>
          <p className="mt-6 text-center text-body-slate dark:text-muted-foreground">
            In the meantime, <Link to="/explore" className="font-semibold text-teal underline-offset-4 hover:underline">start a course</Link> or try a <Link to="/challenges/30-day" className="font-semibold text-teal underline-offset-4 hover:underline">challenge</Link>.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
