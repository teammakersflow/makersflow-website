import { CreditCard, Lock } from "lucide-react";
import type { Totals } from "@/lib/checkout-totals";
import { formatPrice } from "@/lib/store-data";

/* MakersFlow redesign 2026 — final "here's exactly what you'll be charged" panel. */
export function PaymentSection({
  totals,
  needsDelivery,
}: {
  totals: Totals;
  needsDelivery: boolean;
}) {
  return (
    <section id="checkout-payment" className="scroll-mt-24">
      <h2 className="mb-4 font-display text-2xl font-semibold text-foreground">Payment</h2>

      <div className="rounded-[20px] border-2 border-line bg-card p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-ice">
            <CreditCard className="h-6 w-6 text-ice-ink" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg font-semibold text-foreground">Pay with Razorpay</p>
            <p className="text-sm text-slate">
              A secure Razorpay window opens next. Choose any of these:
            </p>
            <ul className="mt-2 flex flex-wrap gap-2 text-[13px] font-semibold text-foreground">
              {["UPI", "Debit / credit card", "Net banking", "Wallets"].map((m) => (
                <li key={m} className="rounded-full bg-cloud px-3 py-1.5">
                  {m}
                </li>
              ))}
            </ul>
          </div>
          <Lock className="h-5 w-5 shrink-0 text-sprout-ink" aria-label="Secure" />
        </div>

        <dl className="mt-5 grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 border-t-2 border-line pt-4 text-[15px]">
          <dt className="text-slate">Subtotal</dt>
          <dd className="text-right font-semibold">{formatPrice(totals.subtotal)}</dd>
          {totals.discount > 0 && (
            <>
              <dt className="text-slate">Discount</dt>
              <dd className="text-right font-semibold text-sprout-ink">
                −{formatPrice(totals.discount)}
              </dd>
            </>
          )}
          <dt className="text-slate">GST</dt>
          <dd className="text-right font-semibold">{formatPrice(totals.tax)}</dd>
          {needsDelivery && (
            <>
              <dt className="text-slate">Delivery</dt>
              <dd className="text-right font-semibold">
                {totals.shippingFee === 0 ? "Free" : formatPrice(totals.shippingFee)}
              </dd>
            </>
          )}
        </dl>
        <div className="mt-3 flex items-baseline justify-between border-t-2 border-dashed border-line pt-3">
          <span className="font-display text-lg font-semibold">You pay</span>
          <span className="font-display text-3xl font-bold text-foreground">
            {formatPrice(totals.total)}
          </span>
        </div>
      </div>
    </section>
  );
}