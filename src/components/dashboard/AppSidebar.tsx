import { useEffect, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Compass,
  GraduationCap,
  LineChart,
  ShoppingBag,
  User,
  LogOut,
  Menu,
  X,
  Newspaper,
  Bell,
  Receipt,
  PanelLeftClose,
  PanelLeftOpen,
  Heart,
  ShoppingCart,
} from "lucide-react";
import { signOut } from "@/integrations/supabase/auth";
import { cn } from "@/lib/utils";
import { hasUnreadNotifications } from "@/lib/notifications";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Logo } from "@/components/brand/Logo";
import { CartIcon } from "@/components/store/CartIcon";
import { useCart } from "@/lib/cart";

/* MakersFlow redesign 2026 — student sidebar.
   Three groups (Learn, Shop, Account), active item = white card with a
   turquoise bar on the left, collapses to icons, a slide-in drawer and a
   navy bottom bar on phones. Routes are unchanged; only labels changed
   ("Explore" → "Courses", "Store" → "Kits"). */

type NavItem = { label: string; to: string; icon: typeof LayoutDashboard };

const GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Learn",
    items: [
      { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { label: "Courses", to: "/explore", icon: Compass },
      { label: "My courses", to: "/my-learning", icon: GraduationCap },
      { label: "Progress & certificates", to: "/progress", icon: LineChart },
      { label: "Saved", to: "/favorites", icon: Heart },
    ],
  },
  {
    title: "Shop",
    items: [
      { label: "Kits", to: "/store", icon: ShoppingBag },
      { label: "Cart", to: "/checkout", icon: ShoppingCart },
      { label: "Orders", to: "/orders", icon: Receipt },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Notifications", to: "/notifications", icon: Bell },
      { label: "News & updates", to: "/news", icon: Newspaper },
      { label: "Profile & settings", to: "/profile", icon: User },
    ],
  },
];

// Phone bottom bar: the four places students go most
const BOTTOM_NAV: NavItem[] = [
  { label: "Home", to: "/dashboard", icon: LayoutDashboard },
  { label: "Courses", to: "/explore", icon: Compass },
  { label: "Kits", to: "/store", icon: ShoppingBag },
  { label: "Me", to: "/profile", icon: User },
];

function isActive(pathname: string, to: string) {
  if (pathname === to) return true;
  // Sub-pages count too: /store/123 keeps "Kits" active
  return to !== "/dashboard" && pathname.startsWith(`${to}/`);
}

function NavLink({
  item,
  active,
  collapsed,
  dot,
  badge,
}: {
  item: NavItem;
  active: boolean;
  collapsed?: boolean;
  dot?: boolean;
  /** A count shown next to the label (the cart's item count) */
  badge?: number;
}) {
  const badgeText = badge && badge > 0 ? (badge > 99 ? "99+" : String(badge)) : null;
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      title={collapsed ? (badgeText ? `${item.label} (${badgeText})` : item.label) : undefined}
      // Collapsed: only the icon shows, so name the link for screen readers
      aria-label={
        collapsed ? (badgeText ? `${item.label} (${badgeText} items)` : item.label) : undefined
      }
      aria-current={active ? "page" : undefined}
      className={cn(
        "focus-ring relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] transition-colors",
        active
          ? "bg-card font-semibold text-foreground shadow-[inset_3px_0_0_#51E4DE]"
          : "text-slate hover:bg-card/70 hover:text-foreground",
        collapsed && "justify-center px-0",
      )}
    >
      <span className="relative grid shrink-0 place-items-center">
        <Icon className={cn("h-5 w-5", active ? "text-teal" : "")} aria-hidden />
        {dot && (
          <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-card bg-orange" />
        )}
        {collapsed && badgeText && (
          <span
            className="absolute -right-2.5 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-orange px-1 text-[10px] font-bold text-navy"
            aria-hidden
          >
            {badgeText}
          </span>
        )}
      </span>
      {!collapsed && <span className="truncate">{item.label}</span>}
      {!collapsed && badgeText && (
        <span
          className="ml-auto grid h-6 min-w-6 place-items-center rounded-full bg-orange px-2 text-xs font-bold text-navy"
          aria-hidden
        >
          {badgeText}
        </span>
      )}
      {dot && <span className="sr-only">(new)</span>}
      {badgeText && <span className="sr-only">({badgeText} items)</span>}
    </Link>
  );
}

function NavGroups({
  pathname,
  unread,
  collapsed,
}: {
  pathname: string;
  unread: boolean;
  collapsed?: boolean;
}) {
  const { count: cartCount } = useCart();
  return (
    <nav aria-label="Student menu" className="flex flex-col gap-5">
      {GROUPS.map((g) => (
        <div key={g.title}>
          {collapsed ? (
            <div className="mx-auto mb-2 h-0.5 w-6 rounded-full bg-line" aria-hidden />
          ) : (
            <p className="mb-1.5 px-3 text-xs font-semibold uppercase tracking-[0.08em] text-slate">
              {g.title}
            </p>
          )}
          <ul className="flex flex-col gap-1">
            {g.items.map((item) => (
              <li key={item.to}>
                <NavLink
                  item={item}
                  active={isActive(pathname, item.to)}
                  collapsed={collapsed}
                  dot={item.to === "/notifications" && unread}
                  badge={item.to === "/checkout" ? cartCount : undefined}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SidebarFooter({ collapsed, onLogout }: { collapsed?: boolean; onLogout: () => void }) {
  return (
    <div className="flex shrink-0 flex-col gap-1 border-t-2 border-line p-3">
      <div
        className={cn(
          "flex min-h-11 items-center gap-2 px-3 text-sm text-slate",
          collapsed ? "justify-center px-0" : "justify-between",
        )}
      >
        {!collapsed && <span>Theme</span>}
        <ThemeToggle />
      </div>
      <button
        type="button"
        onClick={onLogout}
        title={collapsed ? "Log out" : undefined}
        className={cn(
          "focus-ring flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-[15px] font-medium text-slate transition-colors hover:bg-peach hover:text-peach-ink",
          collapsed && "justify-center px-0",
        )}
      >
        <LogOut className="h-5 w-5 shrink-0" aria-hidden />
        {!collapsed && <span>Log out</span>}
      </button>
    </div>
  );
}

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unread, setUnread] = useState(false);
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Remember the collapsed state between pages and visits
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem("mf_sidebar_collapsed") === "1");
    } catch {
      /* storage unavailable: keep it open */
    }
  }, []);
  const toggleCollapsed = () => {
    setCollapsed((c) => {
      try {
        localStorage.setItem("mf_sidebar_collapsed", c ? "0" : "1");
      } catch {
        /* ignore */
      }
      return !c;
    });
  };

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    let active = true;
    hasUnreadNotifications().then((result) => {
      if (active) setUnread(result);
    });
    return () => {
      active = false;
    };
  }, [pathname]);

  const handleLogout = async () => {
    await signOut();
    navigate({ to: "/" });
  };

  return (
    <>
      {/* The phone top bar is fixed, so the page needs room above it.
          Done here once so every page that uses the sidebar gets it. */}
      <style>{`@media (max-width: 767px) { body:has(.mf-app-topbar) { padding-top: 64px; } }`}</style>

      {/* ── Phone top bar ─────────────────────────────────────────────── */}
      <header className="mf-app-topbar fixed inset-x-0 top-0 z-40 flex h-[64px] items-center justify-between border-b-2 border-line bg-background/90 px-4 backdrop-blur md:hidden">
        <Logo size="sm" />
        <div className="flex items-center gap-3">
          <CartIcon className="rounded-full border-2 border-navy bg-card dark:border-line" />
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="focus-ring grid h-11 w-11 place-items-center rounded-full border-2 border-navy bg-turquoise text-navy dark:border-line"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
          >
            <Menu className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </header>

      {/* ── Desktop sidebar ───────────────────────────────────────────── */}
      <aside
        className={cn(
          "sticky top-0 z-30 hidden h-screen shrink-0 flex-col border-r-2 border-line bg-cloud text-foreground transition-[width] duration-300 md:flex",
          collapsed ? "w-[76px]" : "w-[264px]",
        )}
      >
        <div
          className={cn(
            "flex h-[68px] shrink-0 items-center border-b-2 border-line px-4",
            collapsed ? "justify-center" : "justify-between",
          )}
        >
          {!collapsed && <Logo size="sm" />}
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className="focus-ring grid h-10 w-10 shrink-0 place-items-center rounded-xl text-slate transition-colors hover:bg-card hover:text-foreground"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-5 w-5" aria-hidden />
            ) : (
              <PanelLeftClose className="h-5 w-5" aria-hidden />
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <NavGroups pathname={pathname} unread={unread} collapsed={collapsed} />
        </div>

        <SidebarFooter collapsed={collapsed} onLogout={handleLogout} />
      </aside>

      {/* ── Phone drawer ──────────────────────────────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-navy/45 md:hidden"
              aria-hidden
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[300px] max-w-[85vw] flex-col border-r-2 border-navy bg-cloud md:hidden dark:border-line"
            >
              <div className="flex h-[64px] items-center justify-between border-b-2 border-line px-4">
                <Logo size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="focus-ring grid h-11 w-11 place-items-center rounded-full border-2 border-navy bg-card text-foreground dark:border-line"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3">
                <NavGroups pathname={pathname} unread={unread} />
              </div>
              <SidebarFooter onLogout={handleLogout} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Phone bottom bar ──────────────────────────────────────────── */}
      <nav
        aria-label="Quick links"
        className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-4 gap-1 rounded-[22px] bg-navy p-2 shadow-[0_8px_24px_rgba(15,23,42,0.25)] md:hidden dark:border-2 dark:border-line"
      >
        {BOTTOM_NAV.map((item) => {
          const active = isActive(pathname, item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active ? "page" : undefined}
              className={cn(
                "focus-ring relative flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-[14px] text-[11px] font-semibold transition-colors",
                active ? "text-navy" : "text-white/85 hover:text-white",
              )}
            >
              {active && (
                <motion.span
                  layoutId="mf-bottom-active"
                  className="absolute inset-0 rounded-[14px] bg-turquoise"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <Icon className="relative h-5 w-5" aria-hidden />
              <span className="relative">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}