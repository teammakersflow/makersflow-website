import { useRef, useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Cpu, BookOpen, Shirt, Package, Heart, Eye, Bell } from "lucide-react";
import { toast } from "sonner";
import { useCart, flyToCart, getCartIconRect } from "@/lib/cart";
import { formatPrice, type Product } from "@/lib/store-data";
import { cn } from "@/lib/utils";
import { Chip } from "@/components/mf";
import { useAuth } from "@/integrations/supabase/auth";
import { enrollInCourse, isEnrolled } from "@/lib/explore-data";
import { isInWishlist, toggleWishlist } from "@/lib/saved-items-data";

/* MakersFlow redesign 2026 — kit card.
   Sticker card (2px border, solid offset shadow), real product photo or a
   tinted placeholder, availability chip, hover "Quick view", orange CTA. */

// Soft tint + matching icon colour per category (see design handoff doc)
const CATEGORY_TINT: Record<string, { bg: string; ink: string }> = {
  Kits: { bg: "bg-mint", ink: "text-mint-ink" },
  Books: { bg: "bg-ice", ink: "text-ice-ink" },
  Merch: { bg: "bg-blush", ink: "text-blush-ink" },
  Courses: { bg: "bg-butter", ink: "text-butter-ink" },
};

const CATEGORY_ICON: Record<string, typeof Cpu> = {
  Kits: Cpu,
  Books: BookOpen,
  Merch: Shirt,
  Courses: Package,
};

/** "In stock", "Only N left" (5 or fewer) or "Out of stock". -1 means stock is not tracked. */
export function getAvailability(p: Product): {
  label: string;
  tone: "sprout" | "butter" | "muted";
} {
  if (!p.in_stock) return { label: "Out of stock", tone: "muted" };
  const qty = p.stock_quantity ?? -1;
  if (qty > 0 && qty <= 5) return { label: `Only ${qty} left`, tone: "butter" };
  return { label: "In stock", tone: "sprout" };
}

export function AvailabilityChip({ p, className }: { p: Product; className?: string }) {
  const a = getAvailability(p);
  const tint = a.tone === "muted" ? "line" : a.tone;
  return (
    <Chip tint={tint} className={cn("w-fit text-xs", className)}>
      {a.label}
    </Chip>
  );
}

export function ProductCard({
  p,
  index,
  onQuickView,
}: {
  p: Product;
  index: number;
  onQuickView?: (p: Product) => void;
}) {
  const { addItem, cartIconRef, triggerBump } = useCart();
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const [added, setAdded] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  const tint = (p.category && CATEGORY_TINT[p.category]) || CATEGORY_TINT.Kits;
  const Icon = (p.category && CATEGORY_ICON[p.category]) || Package;

  useEffect(() => {
    if (userId && p.is_course && p.course_id) {
      isEnrolled(userId, p.course_id).then(setEnrolled);
    } else {
      setEnrolled(false);
    }
    if (userId && !p.is_course) {
      isInWishlist(userId, p.id).then(setWishlisted);
    } else {
      setWishlisted(false);
    }
  }, [p.id, p.is_course, p.course_id, userId]);

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!userId) {
      toast.error("Please sign in to save kits");
      return;
    }
    const res = await toggleWishlist(userId, p.id);
    if (res.error) toast.error(res.error);
    else {
      setWishlisted(res.wishlisted);
      toast.success(res.wishlisted ? "Saved to your list" : "Removed from your list");
    }
  };

  const discount =
    p.original_price && p.original_price > p.price
      ? Math.round(((p.original_price - p.price) / p.original_price) * 100)
      : null;

  const openDetails = () => navigate({ to: "/store/$id", params: { id: p.id } });

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!p.in_stock) return;

    // Course product
    if (p.is_course && p.course_id) {
      if (!userId) {
        navigate({ to: "/login", search: { redirect: `/course/${p.course_id}` } });
        return;
      }
      if (enrolled) {
        navigate({ to: "/my-learning" });
        return;
      }
      if (p.price === 0) {
        setLoading(true);
        const result = await enrollInCourse(userId, p.course_id);
        setLoading(false);
        if (result.ok) {
          toast.success("You're enrolled. Start learning now!");
          navigate({ to: "/explore" });
        } else {
          toast.error(result.error || "Failed to enroll");
        }
      } else {
        navigate({ to: `/course/${p.course_id}` });
      }
      return;
    }

    // Physical product → sign-in needed before adding to cart
    if (!userId) {
      navigate({ to: "/login", search: { redirect: "/store" } });
      return;
    }

    const from = thumbRef.current?.getBoundingClientRect();
    const to = getCartIconRect(cartIconRef.current);
    if (from && to) {
      flyToCart({ fromRect: from, toRect: to, imageUrl: p.thumbnail_url });
    }

    addItem(p);
    triggerBump();
    toast.success("Added to cart", {
      action: { label: "Checkout", onClick: () => navigate({ to: "/checkout" }) },
    });

    setAdded(true);
    window.setTimeout(() => setAdded(false), 1300);
  };

  const ctaLabel = !p.in_stock
    ? "Out of stock"
    : enrolled
      ? "Continue"
      : p.is_course
        ? p.price === 0
          ? "Start free"
          : "Enroll"
        : "Add to cart";

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.25), ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <article className="group sticker sticker-hover relative flex h-full flex-col overflow-hidden bg-card">
        {/* Photo — click opens the kit page */}
        <div
          ref={thumbRef}
          className={cn("relative m-3 mb-0 aspect-[4/3] overflow-hidden rounded-[14px]", tint.bg)}
        >
          <button
            type="button"
            onClick={openDetails}
            aria-label={`Open ${p.title}`}
            className="focus-ring absolute inset-0 h-full w-full cursor-pointer"
          >
            {p.thumbnail_url ? (
              <img
                src={p.thumbnail_url}
                alt=""
                className={cn(
                  "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105",
                  !p.in_stock && "grayscale-[60%]",
                )}
                loading="lazy"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center">
                <Icon className={cn("h-14 w-14", tint.ink)} strokeWidth={1.6} aria-hidden />
              </span>
            )}
          </button>

          {/* Badge and discount */}
          <div className="pointer-events-none absolute left-2.5 top-2.5 flex gap-1.5">
            {p.badge && (
              <span className="rounded-full border-2 border-navy bg-sunshine px-2.5 py-1 text-xs font-semibold leading-none text-navy">
                {p.badge}
              </span>
            )}
            {discount && p.in_stock && (
              <span className="rounded-full bg-navy px-2.5 py-1 text-xs font-semibold leading-none text-white">
                -{discount}%
              </span>
            )}
          </div>

          {/* Save */}
          {!p.is_course && (
            <button
              type="button"
              onClick={handleToggleWishlist}
              aria-pressed={wishlisted}
              aria-label={wishlisted ? "Remove from saved" : "Save kit"}
              className="focus-ring absolute right-2.5 top-2.5 grid h-9 w-9 place-items-center rounded-full border-2 border-navy bg-card text-navy transition-colors hover:bg-blush"
            >
              <Heart className={cn("h-4 w-4", wishlisted && "fill-berry text-berry")} aria-hidden />
            </button>
          )}

          {/* Quick view — appears on hover or keyboard focus */}
          {onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickView(p);
              }}
              className="focus-ring absolute bottom-2.5 left-1/2 inline-flex -translate-x-1/2 translate-y-2 items-center gap-1.5 rounded-full border-2 border-navy bg-card px-4 py-2 font-display text-sm font-semibold text-navy opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100"
            >
              <Eye className="h-4 w-4" aria-hidden />
              Quick view
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-2.5 p-4 pt-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <AvailabilityChip p={p} />
            {p.subcategory && (
              <span className="rounded-full bg-cloud px-2.5 py-1 text-xs font-semibold leading-none text-slate">
                {p.subcategory}
              </span>
            )}
          </div>

          <h3 className="line-clamp-2 font-display text-lg font-semibold leading-snug text-foreground">
            <button
              type="button"
              onClick={openDetails}
              className="focus-ring cursor-pointer text-left hover:text-teal"
            >
              {p.title}
            </button>
          </h3>

          {p.description && (
            <p className="line-clamp-2 text-sm leading-relaxed text-slate">{p.description}</p>
          )}

          {/* Price + CTA */}
          <div className="mt-auto flex items-end justify-between gap-3 pt-2">
            <div>
              <div className="font-display text-xl font-semibold text-foreground">
                {p.price === 0 ? "Free" : formatPrice(p.price)}
              </div>
              {discount && (
                <div className="text-xs text-slate">
                  <span className="line-through">{formatPrice(p.original_price!)}</span>{" "}
                  <span className="font-semibold text-sprout-ink">
                    Save {formatPrice(p.original_price! - p.price)}
                  </span>
                </div>
              )}
            </div>

            {p.in_stock ? (
              <button
                type="button"
                onClick={handleAdd}
                disabled={loading}
                aria-label={`${ctaLabel}: ${p.title}`}
                className={cn(
                  "focus-ring inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border-2 border-navy px-4 font-display text-sm font-semibold text-navy shadow-btn btn-press disabled:cursor-wait",
                  added ? "bg-sprout" : "bg-orange",
                )}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={loading ? "l" : added ? "a" : "c"}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.15 }}
                    className="inline-flex items-center gap-1"
                  >
                    {loading ? (
                      "Adding…"
                    ) : added ? (
                      <>
                        <Check className="h-4 w-4" strokeWidth={3} aria-hidden /> Added
                      </>
                    ) : (
                      ctaLabel
                    )}
                  </motion.span>
                </AnimatePresence>
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toast("We'll let you know when it's back", {
                    description: "Back-in-stock alerts are coming soon.",
                  });
                }}
                className="focus-ring inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-navy bg-card px-4 font-display text-sm font-semibold text-navy hover:bg-cloud"
              >
                <Bell className="h-4 w-4" aria-hidden />
                Notify me
              </button>
            )}
          </div>
        </div>
      </article>
    </motion.div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="h-full overflow-hidden rounded-[20px] border-2 border-line bg-card" aria-hidden>
      <div className="m-3 mb-0 aspect-[4/3] animate-pulse rounded-[14px] bg-cloud" />
      <div className="space-y-3 p-4">
        <div className="h-5 w-20 animate-pulse rounded-full bg-cloud" />
        <div className="h-5 w-4/5 animate-pulse rounded-lg bg-cloud" />
        <div className="h-4 w-3/5 animate-pulse rounded-lg bg-cloud" />
        <div className="flex items-end justify-between pt-2">
          <div className="h-6 w-[64px] animate-pulse rounded bg-cloud" />
          <div className="h-11 w-28 animate-pulse rounded-full bg-cloud" />
        </div>
      </div>
    </div>
  );
}