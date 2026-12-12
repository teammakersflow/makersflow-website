import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Cpu, GraduationCap, Loader2, Lock, Minus, Plus, Trash2, X } from "lucide-react";
import type { CartItem } from "@/lib/cart";
import type { Totals } from "@/lib/checkout-totals";
import type { ShippingQuote } from "@/lib/shipping";
import { formatPrice } from "@/lib/store-data";
import { cn } from "@/lib/utils";

/* MakersFlow redesign 2026 — cart.
   CartItemsList: the line items you can still change.
   CartTotalsCard: the price breakdown, promo code and the action button.
   OrderSummaryCard: both together (kept so existing callers still work).
   All numbers come from one `Totals` object, so they always match the charge. */

export type PromoState =
  | { status: "idle" }
  | { status: "applied"; code: string; amount: number; label: string; couponId: string }
  | { status: "error"; message: string };

// ─── Line items ──────────────────────────────────────────────────────────────

export function CartItemsList({
  items,
  onQty,
  onRemove,
}: {
  items: CartItem[];
  onQty: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <ul id="checkout-cart" className="flex scroll-mt-24 flex-col gap-4">
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <motion.li
            key={item.id}
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.2 }}
          >
            <article className="flex flex-wrap items-center gap-4 rounded-[20px] border-2 border-navy bg-card p-4 dark:border-line sm:flex-nowrap">
              <div
                className={cn(
                  "h-[96px] w-[96px] shrink-0 overflow-hidden rounded-[14px]",
                  item.is_course ? "bg-ice" : "bg-mint",
                )}
              >
                {item.thumbnail_url ? (
                  <img
                    src={item.thumbnail_url}
                    alt=""
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = "none";
                    }}
                  />
                ) : (
                  <span className="grid h-full w-full place-items-center">
                    {item.is_course ? (
                      <GraduationCap className="h-9 w-9 text-ice-ink" aria-hidden />
                    ) : (
                      <Cpu className="h-9 w-9 text-mint-ink" aria-hidden />
                    )}
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1 basis-[160px]">
                <h3 className="line-clamp-2 font-display text-lg font-semibold leading-snug text-foreground">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-sm text-slate">
                  {item.is_course ? "Course" : `${formatPrice(item.price)} each`}
                </p>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  className="focus-ring mt-1.5 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-peach-ink hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  Remove
                </button>
              </div>

              <div className="ml-auto flex items-center gap-5">
                {/* Courses are one per account, so no quantity stepper. */}
                {!item.is_course && (
                  <div
                    role="group"
                    aria-label={`Quantity for ${item.title}`}
                    className="inline-flex items-center overflow-hidden rounded-full border-2 border-navy bg-card dark:border-line"
                  >
                    <button
                      type="button"
                      onClick={() => onQty(item.id, item.qty - 1)}
                      disabled={item.qty <= 1}
                      aria-label="Decrease quantity"
                      className="focus-ring grid h-11 w-11 place-items-center text-foreground hover:bg-cloud disabled:text-slate disabled:hover:bg-transparent"
                    >
                      <Minus className="h-4 w-4" aria-hidden />
                    </button>
                    <span
                      aria-live="polite"
                      className="min-w-[32px] text-center font-display text-lg font-semibold"
                    >
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onQty(item.id, item.qty + 1)}
                      aria-label="Increase quantity"
                      className="focus-ring grid h-11 w-11 place-items-center text-foreground hover:bg-cloud"
                    >
                      <Plus className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                )}
                <b className="min-w-[88px] text-right font-display text-xl font-semibold text-foreground">
                  {formatPrice(item.price * item.qty)}
                </b>
              </div>
            </article>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

// ─── Totals, promo and action ────────────────────────────────────────────────

export function CartTotalsCard({
  totals,
  quote,
  quoteLoading,
  needsDelivery,
  deliveryPending,
  promo,
  onApplyPromo,
  onRemovePromo,
  applyingPromo,
  children,
}: {
  totals: Totals;
  quote: ShippingQuote | null;
  quoteLoading: boolean;
  needsDelivery: boolean;
  /** True until a destination PIN code is known — no fee is charged yet. */
  deliveryPending?: boolean;
  promo: PromoState;
  onApplyPromo: (code: string) => void;
  onRemovePromo: () => void;
  applyingPromo: boolean;
  /** The main action, e.g. "Continue to address". */
  children?: React.ReactNode;
}) {
  const [promoInput, setPromoInput] = useState("");

  const shippingLabel = () => {
    if (!needsDelivery) return "Delivery";
    if (quoteLoading) return "Delivery (calculating…)";
    if (!deliveryPending && quote?.courier) return `Delivery via ${quote.courier}`;
    return "Delivery";
  };

  const shippingValue = !needsDelivery
    ? "Not needed"
    : deliveryPending
      ? "Next step"
      : totals.shippingFee === 0
        ? "Free"
        : formatPrice(totals.shippingFee);

  return (
    <section
      aria-label="Order summary"
      className="flex flex-col gap-5 rounded-[24px] border-2 border-navy bg-card p-6 shadow-sticker-lg dark:border-line"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold text-foreground">Order summary</h2>
        <span className="rounded-full bg-cloud px-2.5 py-1 text-xs font-semibold text-slate">
          {totals.itemCount} {totals.itemCount === 1 ? "item" : "items"}
        </span>
      </div>

      {/* Promo code */}
      {promo.status === "applied" ? (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-sprout px-4 py-3">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0 text-sprout-ink" strokeWidth={3} aria-hidden />
            <div>
              <p className="font-mono text-sm font-semibold tracking-wider text-sprout-ink">
                {promo.code}
              </p>
              <p className="text-xs text-sprout-ink">{promo.label} applied</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRemovePromo}
            aria-label="Remove promo code"
            className="focus-ring grid h-9 w-9 place-items-center rounded-full text-sprout-ink hover:bg-card/60"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      ) : (
        <div>
          <label htmlFor="promo-code" className="sr-only">
            Promo code
          </label>
          <div className="flex gap-2">
            <input
              id="promo-code"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
              onKeyDown={(e) => {
                if (e.key === "Enter" && promoInput.trim()) onApplyPromo(promoInput.trim());
              }}
              placeholder="Promo code"
              spellCheck={false}
              aria-invalid={promo.status === "error"}
              aria-describedby={promo.status === "error" ? "promo-error" : undefined}
              className="min-h-12 min-w-0 flex-1 rounded-xl border-2 border-line bg-card px-4 font-mono text-[15px] tracking-wider text-foreground placeholder:font-sans placeholder:tracking-normal placeholder:text-slate input-ring"
            />
            <button
              type="button"
              onClick={() => promoInput.trim() && onApplyPromo(promoInput.trim())}
              disabled={applyingPromo || !promoInput.trim()}
              className="focus-ring inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl border-2 border-navy bg-card px-4 font-display font-semibold text-foreground hover:bg-cloud disabled:border-line disabled:text-slate disabled:hover:bg-card dark:border-line"
            >
              {applyingPromo && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              Apply
            </button>
          </div>
          {promo.status === "error" && (
            <p id="promo-error" className="mt-1.5 text-[13px] font-semibold text-peach-ink">
              {promo.message}
            </p>
          )}
        </div>
      )}

      {/* Breakdown */}
      <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-2.5 text-[15px]">
        <dt className="text-slate">Subtotal</dt>
        <dd className="text-right font-semibold text-foreground">{formatPrice(totals.subtotal)}</dd>

        {totals.discount > 0 && (
          <>
            <dt className="text-slate">
              Discount{promo.status === "applied" ? ` (${promo.code})` : ""}
            </dt>
            <dd className="text-right font-semibold text-sprout-ink">
              −{formatPrice(totals.discount)}
            </dd>
          </>
        )}

        <dt className="text-slate">GST ({totals.avgGstRate}%)</dt>
        <dd className="text-right font-semibold text-foreground">{formatPrice(totals.tax)}</dd>

        <dt className="text-slate">{shippingLabel()}</dt>
        <dd
          className={cn(
            "text-right font-semibold",
            shippingValue === "Free" ? "text-sprout-ink" : "text-foreground",
          )}
        >
          {shippingValue}
        </dd>
      </dl>

      {needsDelivery && !deliveryPending && !quoteLoading && quote?.etdDays ? (
        <p className="-mt-2 flex items-center gap-1.5 text-[13px] font-semibold text-sprout-ink">
          <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
          Arrives in about {quote.etdDays} {quote.etdDays === 1 ? "day" : "days"}
        </p>
      ) : null}

      <div className="flex items-baseline justify-between border-t-2 border-dashed border-line pt-4">
        <span className="font-display text-lg font-semibold text-foreground">
          {needsDelivery && deliveryPending ? "Total before delivery" : "Total"}
        </span>
        <motion.span
          key={totals.total}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="font-display text-3xl font-bold text-foreground"
        >
          {formatPrice(totals.total)}
        </motion.span>
      </div>

      {children}

      <p className="flex items-center justify-center gap-1.5 text-[13px] text-slate">
        <Lock className="h-3.5 w-3.5" aria-hidden />
        Secure payment with Razorpay
      </p>
    </section>
  );
}

// ─── Compact summary beside the address and payment steps ──────────────────

export function OrderMiniSummary({
  items,
  totals,
  needsDelivery,
  deliveryPending,
  onEdit,
}: {
  items: CartItem[];
  totals: Totals;
  needsDelivery: boolean;
  deliveryPending?: boolean;
  onEdit?: () => void;
}) {
  return (
    <section
      aria-label="Your order"
      className="flex flex-col gap-4 rounded-[24px] border-2 border-navy bg-card p-6 shadow-sticker-lg dark:border-line"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold text-foreground">Your order</h2>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="focus-ring min-h-9 text-sm font-semibold text-teal hover:underline"
          >
            Edit cart
          </button>
        )}
      </div>
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3">
            <span
              className={cn(
                "grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl",
                item.is_course ? "bg-ice" : "bg-mint",
              )}
            >
              {item.thumbnail_url ? (
                <img src={item.thumbnail_url} alt="" className="h-full w-full object-cover" />
              ) : item.is_course ? (
                <GraduationCap className="h-6 w-6 text-ice-ink" aria-hidden />
              ) : (
                <Cpu className="h-6 w-6 text-mint-ink" aria-hidden />
              )}
            </span>
            <span className="min-w-0 flex-1 text-[15px] leading-snug text-foreground">
              <span className="line-clamp-2">{item.title}</span>
              {!item.is_course && <span className="text-sm text-slate">× {item.qty}</span>}
            </span>
            <b className="font-display text-base font-semibold">
              {formatPrice(item.price * item.qty)}
            </b>
          </li>
        ))}
      </ul>
      <div className="flex items-baseline justify-between border-t-2 border-dashed border-line pt-4">
        <span className="font-display text-lg font-semibold text-foreground">
          {needsDelivery && deliveryPending ? "Total before delivery" : "Total"}
        </span>
        <span className="font-display text-3xl font-bold text-foreground">
          {formatPrice(totals.total)}
        </span>
      </div>
      <p className="-mt-2 text-[13px] text-slate">
        Includes GST{needsDelivery && !deliveryPending ? " and delivery" : ""}.
      </p>
    </section>
  );
}

// ─── Both together (previous API) ───────────────────────────────────────────

export function OrderSummaryCard(
  props: Omit<React.ComponentProps<typeof CartTotalsCard>, "children"> & {
    items: CartItem[];
    onQty: (id: string, qty: number) => void;
    onRemove: (id: string) => void;
  },
) {
  const { items, onQty, onRemove, ...totalsProps } = props;
  return (
    <div className="flex flex-col gap-6">
      <CartItemsList items={items} onQty={onQty} onRemove={onRemove} />
      <CartTotalsCard {...totalsProps} />
    </div>
  );
}