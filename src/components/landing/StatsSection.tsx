import CountUp from "@/components/CountUp";

export type Stat = { label: string; value?: number; text?: string; suffix?: string; prefix?: string };

const defaultStats: Stat[] = [
  { value: 2, suffix: "k+", label: "Students" },
  { value: 4.8, suffix: "★", label: "Average rating" },
  { text: "[N]", label: "Project courses" },
  { text: "[N]", label: "Hardware kits" },
];

export function StatsSection({ stats = defaultStats }: { stats?: Stat[] }) {
  return (
    <div className="grid gap-8 rounded-[24px] border-2 border-navy bg-mint p-8 shadow-sticker dark:bg-card sm:p-12 lg:grid-cols-2 lg:items-center">
      <div>
        <h2 className="text-balance text-3xl font-bold sm:text-4xl">Building the next generation of makers.</h2>
        <p className="mt-4 text-body-slate dark:text-muted-foreground">From classrooms to communities, MakersFlow helps learners move from curiosity to creation.</p>
      </div>
      <dl className="grid grid-cols-2 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-[20px] border-2 border-line bg-card p-5">
            <dt className="sr-only">{s.label}</dt>
            <dd>
              <span className="block font-display text-3xl font-bold">
                {s.text ?? (<>{s.prefix}<CountUp to={s.value ?? 0} duration={1.8} separator="," />{s.suffix}</>)}
              </span>
              <span className="mt-1 block text-sm text-slate">{s.label}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
