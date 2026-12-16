import { Link } from "@tanstack/react-router";
import { CreditCard, Receipt, ShieldCheck } from "lucide-react";

/* MakersFlow redesign 2026 — Billing.
   There is no subscription and no saved card: each order is paid in the
   Razorpay window at checkout. This tab says so and points to orders and
   invoices, instead of showing a sample plan and card form. */
export function BillingTab() {
  return (
    <section className="rounded-[20px] border-2 border-line bg-card p-6">
      <h2 className="font-display text-2xl font-semibold text-foreground">Billing</h2>
      <p className="mt-1 text-[15px] text-slate">How payments work on MakersFlow.</p>

      <ul className="mt-5 flex flex-col gap-3">
        <li className="flex items-start gap-3 rounded-xl bg-cloud p-4">
          <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-teal" aria-hidden />
          <span className="text-[15px] text-foreground">
            You pay for each order at checkout through Razorpay: UPI, cards, net banking or wallets.
          </span>
        </li>
        <li className="flex items-start gap-3 rounded-xl bg-cloud p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal" aria-hidden />
          <span className="text-[15px] text-foreground">
            MakersFlow doesn't store your card details. Razorpay handles them securely.
          </span>
        </li>
        <li className="flex items-start gap-3 rounded-xl bg-cloud p-4">
          <Receipt className="mt-0.5 h-5 w-5 shrink-0 text-teal" aria-hidden />
          <span className="text-[15px] text-foreground">
            Invoices for every paid order are on your Orders page.
          </span>
        </li>
      </ul>

      <Link
        to="/orders"
        className="focus-ring mt-6 inline-flex min-h-12 items-center rounded-full border-2 border-navy bg-orange px-6 font-display text-base font-semibold text-navy shadow-btn btn-press"
      >
        View orders and invoices
      </Link>
    </section>
  );
}