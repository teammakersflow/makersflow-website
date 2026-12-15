import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Cpu,
  GraduationCap,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { CartIcon } from "@/components/store/CartIcon";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { AvailabilityChip, ProductCard } from "@/components/store/ProductCard";
import { Chip } from "@/components/mf";
import { useAuth } from "@/integrations/supabase/auth";
import {
  fetchProduct,
  fetchProducts,
  formatPrice,
  fetchProductReviews,
  submitProductReview,
  fetchMyProductReview,
  updateProductReview,
  type Product,
} from "@/lib/store-data";
import { fetchShiprocketRate, parseEtdDays } from "@/lib/shipping";
import { useCart, flyToCart, getCartIconRect } from "@/lib/cart";
import { ImageCarousel } from "@/components/common/ImageCarousel";
import { cn } from "@/lib/utils";

/* MakersFlow redesign 2026 — Kit details page (route /store/$id).
   Gallery, availability, price, quantity, Add to cart / Buy now, delivery PIN
   check, what's in the box, linked course, related kits and reviews.
   Cart, checkout and review logic are unchanged. */

export const Route = createFileRoute("/store/$id")({
  head: () => ({
    meta: [
      { title: "Kit — MakersFlow" },
      {
        name: "description",
        content: "Kit details, what's in the box, price and delivery on MakersFlow.",
      },
    ],
  }),
  component: ProductDetailPage,
});

const MAX_QTY = 9;

function PageShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  // The server renders without a user. Wait until the page is running in the
  // browser before switching layout, or React keeps the server's class and
  // the page ends up below the sidebar.
  const mounted = useMounted();
  const ready = mounted && !loading;
  const signedIn = ready && !!user;
  return (
    <div
      className={
        signedIn
          ? "flex min-h-screen w-full flex-col bg-background md:flex-row"
          : "min-h-screen w-full bg-background"
      }
    >
      {!ready ? null : signedIn ? <AppSidebar /> : <Header />}
      <main className="min-w-0 flex-1 overflow-x-hidden">{children}</main>
      {ready && !signedIn && <Footer />}
    </div>
  );
}

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

function ProductDetailPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { addItem, cartIconRef, triggerBump } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const { user } = useAuth();
  // Same as PageShell: only float the cart once running in the browser.
  const mounted = useMounted();
  const signedIn = mounted && !!user;

  const productQ = useQuery({
    queryKey: ["store", "product", id],
    queryFn: () => fetchProduct(id),
  });

  // Same cached list the Kits page uses, for "Makers also added"
  const allQ = useQuery({
    queryKey: ["store", "products"],
    queryFn: fetchProducts,
    staleTime: 5 * 60 * 1000,
  });

  const p = productQ.data;

  const related = useMemo(() => {
    if (!p) return [] as Product[];
    const others = (allQ.data ?? []).filter((x) => x.id !== p.id && !x.is_course);
    const sameSub = others.filter((x) => p.subcategory && x.subcategory === p.subcategory);
    const sameCat = others.filter(
      (x) => x.category === p.category && !sameSub.some((s) => s.id === x.id),
    );
    return [...sameSub, ...sameCat].slice(0, 4);
  }, [allQ.data, p]);

  if (productQ.isLoading) {
    return (
      <PageShell>
        <div className="mx-auto max-w-[1296px] px-4 py-10 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="aspect-square animate-pulse rounded-[24px] bg-cloud" />
            <div className="space-y-4">
              <div className="h-6 w-1/3 animate-pulse rounded-full bg-cloud" />
              <div className="h-10 w-3/4 animate-pulse rounded-lg bg-cloud" />
              <div className="h-4 w-full animate-pulse rounded bg-cloud" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-cloud" />
              <div className="h-12 w-1/2 animate-pulse rounded-full bg-cloud" />
            </div>
          </div>
        </div>
      </PageShell>
    );
  }

  if (!p) {
    return (
      <PageShell>
        <div className="grid min-h-[60vh] place-items-center px-6 text-center">
          <div>
            <div className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-[20px] border-2 border-navy bg-peach">
              <Cpu className="h-9 w-9 text-peach-ink" aria-hidden />
            </div>
            <h1 className="font-display text-3xl font-semibold text-foreground">Kit not found</h1>
            <p className="mt-2 text-slate">It may have been removed or the link is wrong.</p>
            <Link
              to="/store"
              className="focus-ring mt-6 inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-navy bg-orange px-6 font-display font-semibold text-navy shadow-btn btn-press"
            >
              Browse all kits
            </Link>
          </div>
        </div>
      </PageShell>
    );
  }

  const images =
    p.images && p.images.length > 0 ? p.images : p.thumbnail_url ? [p.thumbnail_url] : [];
  const discount =
    p.original_price && p.original_price > p.price
      ? Math.round(((p.original_price - p.price) / p.original_price) * 100)
      : null;
  const stockCap =
    p.stock_quantity != null && p.stock_quantity > 0
      ? Math.min(MAX_QTY, p.stock_quantity)
      : MAX_QTY;

  const requireSignIn = () => {
    navigate({ to: "/login", search: { redirect: `/store/${p.id}` } });
  };

  const handleAdd = () => {
    if (!p.in_stock) return;
    if (!user) return requireSignIn();

    const from = heroRef.current?.getBoundingClientRect();
    const to = getCartIconRect(cartIconRef.current);
    if (from && to) flyToCart({ fromRect: from, toRect: to, imageUrl: p.thumbnail_url });

    addItem(p, qty);
    triggerBump();
    toast.success(`Added ${qty > 1 ? `${qty} × ` : ""}${p.title} to cart`, {
      action: { label: "Checkout", onClick: () => navigate({ to: "/checkout" }) },
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1300);
  };

  const handleBuyNow = () => {
    if (!p.in_stock) return;
    if (!user) return requireSignIn();
    addItem(p, qty);
    triggerBump();
    navigate({ to: "/checkout" });
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-[1296px] px-4 py-6 sm:px-6 lg:py-10">
        {/* Breadcrumb + cart */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate">
              <li>
                <Link to="/store" className="focus-ring font-semibold text-teal hover:underline">
                  Kits
                </Link>
              </li>
              {p.subcategory && (
                <>
                  <ChevronRight className="h-4 w-4" aria-hidden />
                  <li>{p.subcategory}</li>
                </>
              )}
              <ChevronRight className="h-4 w-4" aria-hidden />
              <li aria-current="page" className="line-clamp-1 font-semibold text-foreground">
                {p.title}
              </li>
            </ol>
          </nav>
          <CartIcon floating={signedIn} />
        </div>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Gallery */}
          <div ref={heroRef} className="lg:sticky lg:top-6 lg:self-start">
            {images.length > 0 ? (
              <div className="overflow-hidden rounded-[24px] border-2 border-navy bg-mint shadow-sticker">
                <ImageCarousel
                  images={images}
                  alt={p.title}
                  badge={
                    p.badge ? (
                      <span className="rounded-full border-2 border-navy bg-sunshine px-3 py-1 text-xs font-semibold text-navy">
                        {p.badge}
                      </span>
                    ) : undefined
                  }
                />
              </div>
            ) : (
              <div className="grid aspect-square place-items-center rounded-[24px] border-2 border-navy bg-mint shadow-sticker">
                <Cpu className="h-[96px] w-[96px] text-mint-ink" strokeWidth={1.4} aria-hidden />
              </div>
            )}
          </div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col gap-5"
          >
            <div className="flex flex-wrap items-center gap-2">
              <AvailabilityChip p={p} />
              {p.subcategory && <Chip tint="mint">{p.subcategory}</Chip>}
              {p.category && p.category !== p.subcategory && <Chip tint="line">{p.category}</Chip>}
            </div>

            <h1 className="font-display text-4xl font-bold leading-tight text-foreground md:text-5xl">
              {p.title}
            </h1>

            {p.rating != null && p.total_reviews ? (
              <a
                href="#reviews"
                className="focus-ring inline-flex w-fit items-center gap-2 text-sm"
              >
                <span className="flex" aria-hidden>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-4 w-4",
                        i < Math.round(p.rating!) ? "fill-sunshine text-butter-ink" : "text-line",
                      )}
                    />
                  ))}
                </span>
                <span className="font-semibold text-foreground">{p.rating.toFixed(1)}</span>
                <span className="text-teal underline-offset-4 hover:underline">
                  {p.total_reviews} review{p.total_reviews === 1 ? "" : "s"}
                </span>
              </a>
            ) : null}

            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-display text-5xl font-semibold text-foreground">
                {p.price === 0 ? "Free" : formatPrice(p.price)}
              </span>
              {discount && (
                <>
                  <span className="text-lg text-slate line-through">
                    {formatPrice(p.original_price!)}
                  </span>
                  <Chip tint="sprout">Save {discount}%</Chip>
                </>
              )}
            </div>
            <p className="-mt-3 text-sm text-slate">Plus GST, shown in your cart.</p>

            {p.description && (
              <p className="text-lg leading-relaxed text-foreground/85">{p.description}</p>
            )}

            {/* Quantity + actions */}
            {p.in_stock ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span id="qty-label" className="text-sm font-semibold text-foreground">
                    Quantity
                  </span>
                  <div
                    role="group"
                    aria-labelledby="qty-label"
                    className="inline-flex items-center overflow-hidden rounded-full border-2 border-navy bg-card"
                  >
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      disabled={qty <= 1}
                      aria-label="Decrease quantity"
                      className="focus-ring grid h-11 w-11 place-items-center text-navy hover:bg-cloud disabled:text-slate disabled:hover:bg-transparent dark:text-foreground"
                    >
                      <Minus className="h-4 w-4" aria-hidden />
                    </button>
                    <span
                      aria-live="polite"
                      className="min-w-10 text-center font-display text-lg font-semibold"
                    >
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(stockCap, q + 1))}
                      disabled={qty >= stockCap}
                      aria-label="Increase quantity"
                      className="focus-ring grid h-11 w-11 place-items-center text-navy hover:bg-cloud disabled:text-slate disabled:hover:bg-transparent dark:text-foreground"
                    >
                      <Plus className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleAdd}
                    className={cn(
                      "focus-ring inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-full border-2 border-navy px-7 font-display text-lg font-semibold text-navy shadow-btn btn-press",
                      added ? "bg-sprout" : "bg-orange",
                    )}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={added ? "added" : "idle"}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.15 }}
                        className="inline-flex items-center gap-2"
                      >
                        {added ? (
                          <>
                            <Check className="h-5 w-5" strokeWidth={3} aria-hidden /> Added
                          </>
                        ) : (
                          "Add to cart"
                        )}
                      </motion.span>
                    </AnimatePresence>
                  </button>
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="focus-ring inline-flex min-h-14 flex-1 items-center justify-center rounded-full border-2 border-navy bg-card px-7 font-display text-lg font-semibold text-foreground hover:bg-cloud dark:border-line"
                  >
                    Buy now
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-[20px] border-2 border-line bg-cloud p-5">
                <p className="font-display text-lg font-semibold text-foreground">
                  This kit is out of stock
                </p>
                <p className="mt-1 text-sm text-slate">
                  Back-in-stock alerts are coming soon. Meanwhile, see similar kits below.
                </p>
              </div>
            )}

            <DeliveryCheck product={p} qty={qty} />

            {/* Linked course */}
            {!p.is_course && p.course_id && (
              <Link
                to="/course/$id"
                params={{ id: p.course_id }}
                className="focus-ring group flex items-center gap-4 rounded-[20px] border-2 border-navy bg-ice p-4 transition-colors hover:bg-ice/70"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-card">
                  <GraduationCap className="h-6 w-6 text-ice-ink" aria-hidden />
                </span>
                <span className="flex-1">
                  <span className="block font-display text-lg font-semibold text-foreground">
                    Learn with this kit
                  </span>
                  <span className="block text-sm text-ice-ink">
                    Open the course that uses these parts
                  </span>
                </span>
                <ArrowRight
                  className="h-5 w-5 text-ice-ink transition-transform group-hover:translate-x-1"
                  aria-hidden
                />
              </Link>
            )}

            {/* What's in the box */}
            {p.features && p.features.length > 0 && (
              <section className="rounded-[20px] border-2 border-line bg-card p-5">
                <h2 className="mb-3 font-display text-xl font-semibold text-foreground">
                  What's in the box
                </h2>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {p.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-[15px] text-foreground">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-sprout-ink"
                        strokeWidth={3}
                        aria-hidden
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <ul className="grid gap-3 sm:grid-cols-2">
              <li className="flex items-center gap-3 rounded-[16px] bg-cloud p-3.5 text-sm font-semibold text-foreground">
                <ShieldCheck className="h-5 w-5 text-teal" aria-hidden />
                Secure payment via Razorpay
              </li>
              <li className="flex items-center gap-3 rounded-[16px] bg-cloud p-3.5 text-sm font-semibold text-foreground">
                <Truck className="h-5 w-5 text-teal" aria-hidden />
                Delivered across India
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Makers also added */}
        {related.length > 0 && (
          <section className="mt-[64px]">
            <div className="mb-6 flex items-baseline justify-between gap-4">
              <h2 className="font-display text-3xl font-semibold text-foreground">
                Makers also added
              </h2>
              <Link
                to="/store"
                className="focus-ring text-sm font-semibold text-teal hover:underline"
              >
                View all kits
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((r, i) => (
                <ProductCard key={r.id} p={r} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* Reviews */}
        <section id="reviews" className="mt-[64px] scroll-mt-6 border-t-2 border-line pt-10">
          <h2 className="mb-6 font-display text-3xl font-semibold text-foreground">Reviews</h2>
          <ProductReviewsSection productId={p.id} />
        </section>
      </div>
    </PageShell>
  );
}

/* ── Delivery PIN check ───────────────────────────────────────────────
   Asks the existing shipping-rate endpoint for a quote. Read-only: it does
   not create a shipment. If the courier can't be reached, we say so and
   confirm the cost at checkout. */
function DeliveryCheck({ product, qty }: { product: Product; qty: number }) {
  const [pin, setPin] = useState("");
  const [state, setState] = useState<
    | { kind: "idle" }
    | { kind: "loading" }
    | { kind: "ok"; days: number | null; fee: number }
    | { kind: "unknown" }
    | { kind: "invalid" }
  >({ kind: "idle" });

  if (product.is_course) return null;

  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pin.replace(/\D/g, "");
    if (clean.length !== 6) {
      setState({ kind: "invalid" });
      return;
    }
    setState({ kind: "loading" });
    const rate = await fetchShiprocketRate({
      pincode: clean,
      weightKg: (product.weight_kg ?? 0.5) * qty,
      declaredValue: product.price * qty,
    });
    if (rate && typeof rate.fee === "number") {
      setState({ kind: "ok", days: parseEtdDays(rate.etd), fee: Math.round(rate.fee) });
    } else {
      setState({ kind: "unknown" });
    }
  };

  return (
    <form onSubmit={check} className="rounded-[20px] border-2 border-line bg-card p-4">
      <label htmlFor="pin" className="flex items-center gap-2 text-sm font-semibold">
        <Truck className="h-4 w-4 text-teal" aria-hidden />
        Check delivery to your PIN code
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="pin"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          placeholder="6-digit PIN"
          aria-describedby="pin-result"
          className="min-h-11 w-full max-w-[200px] rounded-xl border-2 border-line bg-card px-4 text-base text-foreground placeholder:text-slate input-ring"
        />
        <button
          type="submit"
          disabled={state.kind === "loading"}
          className="focus-ring min-h-11 rounded-full border-2 border-navy bg-card px-5 font-display font-semibold text-foreground hover:bg-cloud disabled:cursor-wait dark:border-line"
        >
          {state.kind === "loading" ? "Checking…" : "Check"}
        </button>
      </div>
      <p id="pin-result" aria-live="polite" className="mt-2 min-h-5 text-sm">
        {state.kind === "invalid" && (
          <span className="font-semibold text-peach-ink">Enter a 6-digit PIN code.</span>
        )}
        {state.kind === "ok" && (
          <span className="text-sprout-ink">
            <b>Delivers to {pin}</b>
            {state.days ? ` in about ${state.days} days` : ""}. Shipping about{" "}
            {state.fee === 0 ? "free" : formatPrice(state.fee)}; final cost shown at checkout.
          </span>
        )}
        {state.kind === "unknown" && (
          <span className="text-slate">
            We couldn't check this PIN right now. Delivery and cost are confirmed at checkout.
          </span>
        )}
      </p>
    </form>
  );
}

/* ── Reviews (logic unchanged, restyled) ─────────────────────────────── */
function ProductReviewsSection({ productId }: { productId: string }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(false);

  const reviewsQ = useQuery({
    queryKey: ["product-reviews", productId],
    queryFn: () => fetchProductReviews(productId),
  });

  const myReviewQ = useQuery({
    queryKey: ["my-product-review", productId, user?.id],
    queryFn: () => fetchMyProductReview(productId),
    enabled: Boolean(user),
  });

  const myReview = myReviewQ.data ?? null;

  const handleEdit = () => {
    if (!myReview) return;
    setRating(myReview.rating);
    setComment(myReview.comment ?? "");
    setEditing(true);
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setRating(5);
    setComment("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in to submit a review");
      return;
    }
    setSubmitting(true);
    const res =
      editing && myReview
        ? await updateProductReview(myReview.id, rating, comment)
        : await submitProductReview(user.id, productId, rating, comment);
    setSubmitting(false);

    if (res.ok) {
      toast.success(
        editing
          ? "Review updated. It will show once it's approved."
          : "Thanks! Your review will show once it's approved.",
      );
      setEditing(false);
      setRating(5);
      setComment("");
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["product-reviews", productId] }),
        qc.invalidateQueries({ queryKey: ["my-product-review", productId] }),
        qc.invalidateQueries({ queryKey: ["store", "product", productId] }),
        qc.invalidateQueries({ queryKey: ["store", "products"] }),
      ]);
    } else {
      toast.error(res.error ?? "Could not save review");
    }
  };

  const reviews = reviewsQ.data ?? [];
  const showForm = user && (!myReview || editing);

  return (
    <div className="grid gap-[32px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      {/* Write / your review */}
      <div className="flex flex-col gap-4">
        {!user && (
          <div className="rounded-[20px] border-2 border-line bg-cloud p-5">
            <p className="text-[15px] text-foreground">
              <Link to="/login" className="focus-ring font-semibold text-teal hover:underline">
                Log in
              </Link>{" "}
              to review this kit.
            </p>
          </div>
        )}

        {user && myReview && !editing && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border-2 border-line bg-butter p-5">
            <div>
              <p className="font-display text-lg font-semibold text-butter-ink">Your review</p>
              <p className="text-sm text-butter-ink">Status: {myReview.status}</p>
            </div>
            <button
              type="button"
              onClick={handleEdit}
              disabled={myReviewQ.isLoading}
              className="focus-ring min-h-11 rounded-full border-2 border-navy bg-card px-5 font-display font-semibold text-foreground hover:bg-cloud disabled:opacity-50"
            >
              Edit review
            </button>
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 rounded-[24px] border-2 border-navy bg-card p-6 shadow-sticker"
          >
            <h3 className="font-display text-xl font-semibold text-foreground">
              {editing ? "Edit your review" : "Review this kit"}
            </h3>

            <div role="radiogroup" aria-label="Rating" className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={star === rating}
                  aria-label={`${star} star${star === 1 ? "" : "s"}`}
                  onClick={() => setRating(star)}
                  className="focus-ring grid h-11 w-11 place-items-center rounded-lg transition-transform hover:scale-110"
                >
                  <Star
                    className={cn(
                      "h-[32px] w-[32px]",
                      star <= rating ? "fill-sunshine text-butter-ink" : "text-line",
                    )}
                    aria-hidden
                  />
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="review-text" className="text-sm font-semibold">
                Your review
              </label>
              <textarea
                id="review-text"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What did you build with it? Was it easy to use?"
                className="w-full rounded-xl border-2 border-line bg-card p-3 text-[15px] text-foreground placeholder:text-slate input-ring"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={submitting || myReviewQ.isLoading}
                className="focus-ring min-h-11 rounded-full border-2 border-navy bg-orange px-6 font-display font-semibold text-navy shadow-btn btn-press disabled:cursor-wait disabled:opacity-60"
              >
                {submitting
                  ? editing
                    ? "Updating…"
                    : "Posting…"
                  : editing
                    ? "Update review"
                    : "Post review"}
              </button>
              {editing && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={submitting}
                  className="focus-ring min-h-11 px-2 font-semibold text-teal hover:underline"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}
      </div>

      {/* Approved reviews */}
      <div className="flex flex-col gap-4">
        {reviews.length === 0 ? (
          <div className="rounded-[20px] border-2 border-dashed border-line p-[32px] text-center">
            <p className="text-[15px] text-slate">
              No reviews yet. Be the first to review this kit.
            </p>
          </div>
        ) : (
          reviews.map((r) => (
            <article key={r.id} className="rounded-[20px] border-2 border-line bg-card p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="grid h-10 w-10 place-items-center rounded-full bg-turquoise font-display text-base font-semibold text-navy"
                  >
                    {(r.user_name ?? "M").slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-[15px] font-semibold text-foreground">
                      {r.user_name ?? "MakersFlow maker"}
                    </p>
                    <p className="text-[13px] text-slate">
                      {new Date(r.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
                <span className="flex" aria-label={`${r.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      aria-hidden
                      className={cn(
                        "h-4 w-4",
                        i < r.rating ? "fill-sunshine text-butter-ink" : "text-line",
                      )}
                    />
                  ))}
                </span>
              </div>
              {r.comment && (
                <p className="mt-3 text-[15px] leading-relaxed text-foreground">{r.comment}</p>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}