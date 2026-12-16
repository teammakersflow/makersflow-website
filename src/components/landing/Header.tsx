import { Link } from "@tanstack/react-router";
import { BookOpen, Home, Menu, Moon, Package, Search, ShoppingCart, Sun, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/integrations/supabase/auth";
import { useCart } from "@/lib/cart";

const NAV = [
  { to: "/", label: "Home", exact: true },
  { to: "/explore", label: "Courses" },
  { to: "/store", label: "Kits" },
  { to: "/community", label: "Community" },
  { to: "/about", label: "About Us" },
] as const;

/** Theme button. Uses the same "makersflow_theme" setting as ThemeToggle (Developer B). */
function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); }, []);
  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("makersflow_theme", next ? "dark" : "light"); } catch {}
    setDark(next);
  };
  return { dark, toggle };
}

export function Header() {
  const { user, loading } = useAuth();
  const { count } = useCart();
  const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  // Logged out: the cart goes to login, then back to the cart. Decided after
  // mount so the server and first client render agree.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const signedOut = mounted && !loading && !user;
  const initial = (user?.email ?? "?").charAt(0).toUpperCase();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [open]);

  const iconBtn = "relative grid size-11 place-items-center rounded-full border-2 border-navy dark:border-line bg-card text-foreground hover:bg-cloud focus-ring";
  const CartBtn = (
    <Link {...(signedOut ? { to: "/login" as const, search: { redirect: "/checkout" } } : { to: "/checkout" as const })} aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`} className={iconBtn}>
      <ShoppingCart className="size-5" aria-hidden="true" />
      {count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 grid min-w-6 h-6 place-items-center rounded-full border-2 border-navy bg-sunshine px-1 text-xs font-bold text-navy">{count}</span>
      )}
    </Link>
  );

  return (
    <>
      <header className="sticky top-0 z-40 border-b-2 border-navy dark:border-line bg-background">
        <div className="mx-auto flex h-[72px] max-w-[1296px] items-center gap-4 px-6">
          <Link to="/" aria-label="MakersFlow home" className="flex shrink-0 items-center rounded-lg focus-ring">
            <img src="/makersflow-logo-dark.png" alt="" width={442} height={339} style={{ height: "var(--logo-h)", width: "auto", maxWidth: "none" }} className="[--logo-h:32px] lg:[--logo-h:40px] dark:hidden" />
            <img src="/makersflow-logo-light.png" alt="" width={442} height={339} style={{ height: "var(--logo-h)", width: "auto", maxWidth: "none" }} className="[--logo-h:32px] lg:[--logo-h:40px] hidden dark:block" />
          </Link>

          <nav aria-label="Main" className="hidden lg:flex items-center gap-1 ml-4">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} activeOptions={{ exact: "exact" in n }}
                className="rounded-full px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-cloud focus-ring"
                activeProps={{ className: "bg-turquoise text-navy hover:bg-turquoise" }}>
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <Link to="/store" aria-label="Search kits and courses" className={`${iconBtn} hidden md:grid`}><Search className="size-5" aria-hidden="true" /></Link>
            <button type="button" onClick={toggle} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className={`${iconBtn} hidden md:grid`}>
              {dark ? <Sun className="size-5" aria-hidden="true" /> : <Moon className="size-5" aria-hidden="true" />}
            </button>
            {CartBtn}
            <div className="hidden lg:flex items-center gap-2 ml-1">
              {!loading && (user ? (
                <>
                  <Button asChild><Link to="/dashboard">My learning</Link></Button>
                  <Link to="/dashboard" aria-label="Your account" className="grid size-11 place-items-center rounded-full border-2 border-navy bg-turquoise font-display font-bold text-navy focus-ring">{initial}</Link>
                </>
              ) : (
                <>
                  <Button asChild variant="secondary"><Link to="/login">Log in</Link></Button>
                  <Button asChild><Link to="/register">Sign up</Link></Button>
                </>
              ))}
            </div>
            <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className={`${iconBtn} lg:hidden`}>
              <Menu className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 flex flex-col bg-navy text-white animate-in fade-in duration-200">
          <div className="flex h-[72px] items-center justify-between px-6">
            <img src="/makersflow-logo-light.png" alt="MakersFlow" width={442} height={339} style={{ height: 32, width: "auto", maxWidth: "none" }} />
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="grid size-11 place-items-center rounded-full border-2 border-white/40 focus-ring"><X className="size-5" aria-hidden="true" /></button>
          </div>
          <nav aria-label="Mobile" className="flex flex-col gap-2 px-6 pt-6">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} activeOptions={{ exact: "exact" in n }}
                className="rounded-2xl px-4 py-4 font-display text-3xl font-semibold hover:bg-white/10 focus-ring"
                activeProps={{ className: "bg-turquoise text-navy hover:bg-turquoise" }}>{n.label}</Link>
            ))}
          </nav>
          <div className="mt-auto flex flex-col gap-3 p-6 pb-28">
            <button type="button" onClick={toggle} className="flex min-h-12 items-center gap-3 rounded-full border-2 border-white/40 px-5 font-semibold focus-ring">
              {dark ? <Sun className="size-5" aria-hidden="true" /> : <Moon className="size-5" aria-hidden="true" />}{dark ? "Light mode" : "Dark mode"}
            </button>
            {user ? (
              <Button asChild variant="brand" size="lg"><Link to="/dashboard" onClick={() => setOpen(false)}>My learning</Link></Button>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Button asChild variant="secondary" size="lg"><Link to="/login" onClick={() => setOpen(false)}>Log in</Link></Button>
                <Button asChild size="lg"><Link to="/register" onClick={() => setOpen(false)}>Sign up</Link></Button>
              </div>
            )}
          </div>
        </div>
      )}

      <nav aria-label="Quick" className="fixed inset-x-4 bottom-4 z-40 flex justify-around rounded-full bg-navy p-1.5 text-white shadow-[0_10px_30px_-8px_rgba(15,23,42,.55)] md:hidden">
        {[
          { to: "/", label: "Home", Icon: Home, exact: true },
          { to: "/explore", label: "Courses", Icon: BookOpen },
          { to: "/store", label: "Kits", Icon: Package },
          { to: user ? "/dashboard" : "/login", label: "Me", Icon: User },
        ].map(({ to, label, Icon, exact }) => (
          <Link key={label} to={to} activeOptions={{ exact: !!exact }}
            className="flex min-h-12 min-w-16 flex-col items-center justify-center gap-0.5 rounded-full px-3 text-xs font-semibold focus-ring"
            activeProps={{ className: "bg-turquoise text-navy" }}>
            <Icon className="size-5" aria-hidden="true" />{label}
          </Link>
        ))}
      </nav>
    </>
  );
}