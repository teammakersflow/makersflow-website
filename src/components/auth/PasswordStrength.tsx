const LEVELS = [
  { label: "Too weak", bar: "bg-peach-ink", text: "text-peach-ink" },
  { label: "Weak", bar: "bg-orange", text: "text-peach-ink" },
  { label: "Good", bar: "bg-sunshine", text: "text-butter-ink" },
  { label: "Strong", bar: "bg-leaf", text: "text-sprout-ink" },
] as const;

export function scorePassword(pwd: string): number {
  if (!pwd) return -1;
  let s = 0;
  if (pwd.length >= 8) s++;
  if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) s++;
  if (/\d/.test(pwd)) s++;
  if (/[^A-Za-z0-9]/.test(pwd)) s++;
  if (pwd.length >= 12 && s === 4) return 3;
  return Math.max(0, Math.min(3, s - 1));
}

export function PasswordStrength({ pwd }: { pwd: string }) {
  const score = scorePassword(pwd);
  if (score < 0) return null;
  const lvl = LEVELS[score];
  return (
    <div className="mt-1 flex items-center gap-3" aria-live="polite">
      <div className="flex flex-1 gap-1.5" aria-hidden="true">
        {LEVELS.map((_, i) => (
          <span key={i} className={`h-2 flex-1 rounded-full transition-colors duration-300 ${i <= score ? lvl.bar : "bg-line"}`} />
        ))}
      </div>
      <span className={`text-[13px] font-semibold ${lvl.text}`}>Password strength: {lvl.label}</span>
    </div>
  );
}
