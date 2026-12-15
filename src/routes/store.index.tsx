import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Package, X, BookOpen, Truck, ShieldCheck } from "lucide-react";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { CartIcon } from "@/components/store/CartIcon";
import { ProductCard, ProductCardSkeleton } from "@/components/store/ProductCard";
import { KitQuickView } from "@/components/store/KitQuickView";
import { fetchProducts, getProductCategories, type Product } from "@/lib/store-data";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { useAuth } from "@/integrations/supabase/auth";
import { FilterChip } from "@/components/mf";

/* MakersFlow redesign 2026 — Kits page (route /store).
   Peach header with search, category chips, "In stock only", price and sort,
   sticker kit cards with quick view. Data and cart logic are unchanged. */

export const Route = createFileRoute("/store/")({
  head: () => ({
    meta: [
      { title: "Kits — MakersFlow" },
      {
        name: "description",
        content:
          "Hands-on kits that match MakersFlow courses: robotics, IoT, electronics and more.",
      },
    ],
  }),
  component: StorePage,
});

type PriceFilter = "all" | "under1000" | "1000to2000" | "above2000";
type SortOrder = "default" | "price-asc" | "price-desc" | "rating";

const PRICE_LABEL: Record<Exclude<PriceFilter, "all">, string> = {
  under1000: "Under ₹1,000",
  "1000to2000": "₹1,000 – ₹2,000",
  above2000: "Above ₹2,000",
};

const SELECT_CLASS =
  "focus-ring h-11 cursor-pointer appearance-none rounded-full border-2 border-navy bg-card bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2356657a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:1rem_1rem] bg-[right_0.9rem_center] bg-no-repeat pl-4 pr-9 text-sm font-semibold text-foreground";

const INFO_CARDS = [
  {
    icon: BookOpen,
    title: "Made for our courses",
    text: "Each kit matches the lessons it's used in.",
  },
  {
    icon: Truck,
    title: "Delivered across India",
    text: "Check delivery to your PIN on the kit page.",
  },
  { icon: ShieldCheck, title: "Secure payment", text: "UPI, cards and net banking via Razorpay." },
];

function StorePage() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceFilter, setPriceFilter] = useState<PriceFilter>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("default");
  const [quickView, setQuickView] = useState<Product | null>(null);
  const { user, loading } = useAuth();
  // The server renders without a user: switch layout only once the page runs
  // in the browser, or React keeps the server's class (page below the sidebar).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const ready = mounted && !loading;
  const signedIn = ready && !!user;

  const productsQ = useQuery({
    queryKey: ["store", "products"],
    queryFn: fetchProducts,
    staleTime: 5 * 60 * 1000,
  });

  const categories = useMemo(() => getProductCategories(productsQ.data ?? []), [productsQ.data]);

  const filtered = useMemo(() => {
    const list = productsQ.data ?? [];
    const q = search.trim().toLowerCase();
    const result = list.filter((p) => {
      const matchCat = category === "All" || p.category === category;
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.description ?? "").toLowerCase().includes(q) ||
        (p.subcategory ?? "").toLowerCase().includes(q);
      const matchStock = !inStockOnly || p.in_stock;
      const matchPrice =
        priceFilter === "all" ||
        (priceFilter === "under1000" && p.price < 1000) ||
        (priceFilter === "1000to2000" && p.price >= 1000 && p.price <= 2000) ||
        (priceFilter === "above2000" && p.price > 2000);
      return matchCat && matchQ && matchStock && matchPrice;
    });

    if (sortOrder === "price-asc") return [...result].sort((a, b) => a.price - b.price);
    if (sortOrder === "price-desc") return [...result].sort((a, b) => b.price - a.price);
    if (sortOrder === "rating") {
      return [...result].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    }
    return result;
  }, [productsQ.data, category, search, inStockOnly, priceFilter, sortOrder]);

  const isLoading = productsQ.isLoading;
  const total = productsQ.data?.length ?? 0;
  const hasFilters = !!search || category !== "All" || priceFilter !== "all" || inStockOnly;

  const clearAll = () => {
    setSearch("");
    setCategory("All");
    setPriceFilter("all");
    setInStockOnly(false);
  };

  return (
    <div
      className={
        signedIn
          ? "flex min-h-screen w-full flex-col bg-background md:flex-row"
          : "min-h-screen w-full bg-background"
      }
    >
      {!ready ? null : signedIn ? <AppSidebar /> : <Header />}

      <main className="min-w-0 flex-1 overflow-x-hidden">
        {/* ── Peach header ─────────────────────────────────────────── */}
        <section className="border-b-2 border-navy bg-peach">
          <div className="mx-auto max-w-[1296px] px-4 py-10 sm:px-6 lg:py-14">
            <div className="flex items-start justify-between gap-4">
              <div className="max-w-2xl">
                <h1 className="font-display text-4xl font-bold leading-tight text-foreground sm:text-5xl">
                  Kits
                </h1>
                <p className="mt-3 text-lg leading-relaxed text-foreground/80">
                  Real parts for real projects. Pick a kit that matches your course and start
                  building.
                </p>
              </div>
              <CartIcon floating={signedIn} />
            </div>

            {/* Search */}
            <form
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="mt-6 flex max-w-2xl gap-2"
            >
              <label htmlFor="kit-search" className="sr-only">
                Search kits
              </label>
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate"
                  aria-hidden
                />
                <input
                  id="kit-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Arduino, sensors, robotics…"
                  className="h-12 w-full rounded-[14px] border-2 border-navy bg-card pl-12 pr-4 text-base text-foreground placeholder:text-slate input-ring"
                />
              </div>
              <button
                type="submit"
                className="focus-ring h-12 rounded-[14px] border-2 border-navy bg-navy px-5 font-display text-base font-semibold text-white"
              >
                Search
              </button>
            </form>

            {/* Info cards */}
            <ul className="mt-9 grid gap-3 sm:grid-cols-3">
              {INFO_CARDS.map(({ icon: Icon, title, text }) => (
                <li
                  key={title}
                  className="flex items-start gap-3 rounded-[18px] border-2 border-navy bg-card p-4"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-peach">
                    <Icon className="h-5 w-5 text-peach-ink" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-display text-base font-semibold text-foreground">
                      {title}
                    </span>
                    <span className="block text-sm text-slate">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Filters ──────────────────────────────────────────────── */}
        <div className="sticky top-0 z-20 border-b-2 border-line bg-background/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1296px] flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="group"
              aria-label="Category"
              className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0"
            >
              {["All", ...categories].map((cat) => (
                <FilterChip key={cat} selected={category === cat} onClick={() => setCategory(cat)}>
                  {cat}
                </FilterChip>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="flex h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-line bg-card px-4 text-sm font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="h-4 w-4 accent-teal"
                />
                In stock only
              </label>

              <label htmlFor="kit-price" className="sr-only">
                Price
              </label>
              <select
                id="kit-price"
                value={priceFilter}
                onChange={(e) => setPriceFilter(e.target.value as PriceFilter)}
                className={SELECT_CLASS}
              >
                <option value="all">All prices</option>
                <option value="under1000">Under ₹1,000</option>
                <option value="1000to2000">₹1,000 – ₹2,000</option>
                <option value="above2000">Above ₹2,000</option>
              </select>

              <label htmlFor="kit-sort" className="sr-only">
                Sort by
              </label>
              <select
                id="kit-sort"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                className={SELECT_CLASS}
              >
                <option value="default">Sort: Featured</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="rating">Top rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── Results ──────────────────────────────────────────────── */}
        <div className="mx-auto max-w-[1296px] space-y-6 px-4 py-9 sm:px-6">
          <div className="flex flex-wrap items-center gap-2" aria-live="polite">
            {!isLoading && (
              <span className="text-sm text-slate">
                Showing <b className="text-foreground">{filtered.length}</b> of {total} kits
              </span>
            )}
            {search && <FilterPill label={`"${search}"`} onClear={() => setSearch("")} />}
            {category !== "All" && (
              <FilterPill label={category} onClear={() => setCategory("All")} />
            )}
            {priceFilter !== "all" && (
              <FilterPill label={PRICE_LABEL[priceFilter]} onClear={() => setPriceFilter("all")} />
            )}
            {inStockOnly && (
              <FilterPill label="In stock only" onClear={() => setInStockOnly(false)} />
            )}
            {hasFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="focus-ring px-1 py-2 text-sm font-semibold text-teal hover:underline"
              >
                Clear all
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : productsQ.isError ? (
            <EmptyState
              title="We couldn't load the kits"
              text="Check your connection and try again."
              action="Try again"
              onAction={() => productsQ.refetch()}
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No kits found"
              text={search ? `Nothing matches "${search}".` : "No kits match these filters."}
              action="Show all kits"
              onAction={clearAll}
            />
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              <AnimatePresence>
                {filtered.map((product, i) => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ProductCard p={product} index={i} onQuickView={setQuickView} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </main>

      {ready && !signedIn && <Footer />}

      <KitQuickView product={quickView} onOpenChange={(open) => !open && setQuickView(null)} />
    </div>
  );
}

function FilterPill({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <button
      type="button"
      onClick={onClear}
      aria-label={`Remove filter: ${label}`}
      className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1.5 text-xs font-semibold text-mint-ink hover:brightness-95"
    >
      {label} <X className="h-3.5 w-3.5" aria-hidden />
    </button>
  );
}

function EmptyState({
  title,
  text,
  action,
  onAction,
}: {
  title: string;
  text: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-20 text-center"
    >
      <div className="mb-4 grid h-20 w-20 place-items-center rounded-[20px] border-2 border-navy bg-peach">
        <Package className="h-9 w-9 text-peach-ink" aria-hidden />
      </div>
      <h2 className="font-display text-2xl font-semibold text-foreground">{title}</h2>
      <p className="mt-2 max-w-xs text-sm text-slate">{text}</p>
      <button
        type="button"
        onClick={onAction}
        className="focus-ring mt-6 inline-flex min-h-11 items-center rounded-full border-2 border-navy bg-orange px-6 font-display text-base font-semibold text-navy shadow-btn btn-press"
      >
        {action}
      </button>
    </motion.div>
  );
}