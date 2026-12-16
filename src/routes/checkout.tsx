import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { EmptyCart } from "@/components/checkout/CheckoutComponents";
import { AddressBook } from "@/components/checkout/AddressBook";
import { CheckoutSteps, type CheckoutStepKey } from "@/components/checkout/CheckoutSteps";
import {
  CartItemsList,
  CartTotalsCard,
  OrderMiniSummary,
  type PromoState,
} from "@/components/checkout/OrderSummaryCard";
import { PaymentSection } from "@/components/checkout/PaymentSection";
import { SlideToPay } from "@/components/checkout/SlideToPay";
import { useAuth } from "@/integrations/supabase/auth";
import { apiClient } from "@/lib/auth/apiClient";
import { courseService } from "@/lib/courseService";
import { productService } from "@/lib/productService";
import {
  createAddress,
  deleteAddress as deleteAddressRow,
  listAddresses,
  updateAddress,
  validateAddress,
  type SavedAddress,
  type ShippingAddress,
} from "@/lib/addresses";
import { useCart, type CartItem } from "@/lib/cart";
import { computeTotals, hasPhysicalItems, totalWeightKg } from "@/lib/checkout-totals";
import { fetchCourseDetail } from "@/lib/explore-data";
import { formatPrice } from "@/lib/store-data";
import { cn } from "@/lib/utils";
import { runRazorpayCheckout } from "@/lib/razorpay-checkout";
import {
  DEFAULT_SHIPPING_SETTINGS,
  fetchShippingSettings,
  fetchShiprocketRate,
  resolveShippingQuote,
  type ShiprocketRate,
  type ShippingSettings,
} from "@/lib/shipping";

export const Route = createFileRoute("/checkout")({
  validateSearch: (search: Record<string, unknown>): { course?: string } => ({
    course: typeof search.course === "string" ? search.course : undefined,
  }),
  head: () => ({ meta: [{ title: "Checkout — MakersFlow" }] }),
  component: CheckoutPage,
});

type DbRow = Record<string, unknown>;

/** A course lives in the cart as "course-<uuid>"; products keep their own id. */
function courseKeyFor(item: CartItem): string {
  if (item.course_id) return item.course_id;
  return item.id.startsWith("course-") ? item.id.slice("course-".length) : item.id;
}

/** Products and courses spell their image column differently across tables. */
function pickThumbnail(row: DbRow): string | null {
  const direct = (row.thumbnail_url as string) ?? (row.image_url as string);
  if (direct) return direct;
  const images = row.images;
  return Array.isArray(images) && typeof images[0] === "string" ? images[0] : null;
}

function CheckoutPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { course: courseParam } = Route.useSearch();
  const { items, subtotal, removeItem, setQty, clear, addItem, syncItems } = useCart();

  const [step, setStep] = useState<CheckoutStepKey>("cart");
  const [promo, setPromo] = useState<PromoState>({ status: "idle" });
  const [applyingPromo, setApplyingPromo] = useState(false);
  const [advancing, setAdvancing] = useState(false);
  const [paying, setPaying] = useState(false);

  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

  const [settings, setSettings] = useState<ShippingSettings>(DEFAULT_SHIPPING_SETTINGS);
  const [rate, setRate] = useState<ShiprocketRate | null>(null);
  const [rateLoading, setRateLoading] = useState(false);

  const needsDelivery = hasPhysicalItems(items);
  const selectedAddress = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId) ?? null,
    [addresses, selectedAddressId],
  );

  const goToStep = useCallback((next: CheckoutStepKey) => {
    setStep(next);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Emptying the cart from a later step must not strand the customer there.
  useEffect(() => {
    if (items.length === 0 && step !== "cart") setStep("cart");
  }, [items.length, step]);

  // ── Re-sync the cart against the database ────────────────────────────────
  // A cart lives in localStorage forever, so a basket filled weeks ago can
  // carry a stale price, an outdated GST rate, or a wrong `is_course` flag.
  // The last one is the dangerous one: a physical kit mis-flagged as a course
  // silently skips delivery. Look every item up in BOTH tables by its raw id
  // and let the database decide what it actually is.
  const syncedRef = useRef(false);

  useEffect(() => {
    // The cart hydrates from localStorage in the provider's own effect, and
    // child effects run before parent ones — so on the very first pass `items`
    // is still empty. Wait for the real cart, then sync exactly once.
    if (syncedRef.current) return;
    const live = items.filter((i) => !i.id.startsWith("demo-"));
    if (live.length === 0) return;
    syncedRef.current = true;

    const productIds = live.filter((i) => !i.id.startsWith("course-")).map((i) => i.id);
    const courseIds = live.map((i) => courseKeyFor(i));

    let cancelled = false;

    Promise.all([
      productIds.length
        ? productService.getProductsByIds(productIds).then((data) => ({ data }))
        : Promise.resolve({ data: [] }),
      courseIds.length
        ? courseService.getCoursesByIds(courseIds).then((data) => ({ data }))
        : Promise.resolve({ data: [] }),
    ]).then(([productRes, courseRes]) => {
      if (cancelled) return;

      const products = new Map<string, DbRow>();
      for (const row of (productRes.data ?? []) as DbRow[]) products.set(String(row.id), row);

      const courses = new Map<string, DbRow>();
      for (const row of (courseRes.data ?? []) as unknown as DbRow[]) courses.set(String(row.id), row);

      const patches = new Map<string, Partial<CartItem>>();

      for (const cartItem of live) {
        // A hit in `products` is authoritative — the id IS a product id.
        const product = products.get(cartItem.id);
        if (product) {
          patches.set(cartItem.id, {
            title: String(product.title ?? cartItem.title),
            price: Number(product.price ?? cartItem.price),
            gst_rate: Number(product.gst_rate ?? 18),
            thumbnail_url: pickThumbnail(product) ?? cartItem.thumbnail_url,
            is_course: Boolean(product.is_course),
            course_id: (product.course_id as string) ?? null,
          });
          continue;
        }

        const key = courseKeyFor(cartItem);
        const course = courses.get(key);
        if (course) {
          patches.set(cartItem.id, {
            title: String(course.title ?? cartItem.title),
            price: Number(course.price ?? cartItem.price),
            gst_rate: Number(course.gst_rate ?? 18),
            thumbnail_url: pickThumbnail(course) ?? cartItem.thumbnail_url,
            is_course: true,
            course_id: key,
          });
        }
      }

      if (patches.size > 0) syncItems(patches);
    });

    return () => {
      cancelled = true;
    };
    // `syncedRef` keeps this to a single run despite the `items` dependency.
  }, [items, syncItems]);

  // ── Admin shipping settings ───────────────────────────────────────────────
  useEffect(() => {
    fetchShippingSettings().then(setSettings);
  }, []);

  // ── "Enroll now" deep link: ?course=<id> ─────────────────────────────────
  useEffect(() => {
    if (!courseParam) return;
    if (items.some((i) => i.is_course && i.course_id === courseParam)) return;

    let cancelled = false;
    fetchCourseDetail(courseParam)
      .then((course) => {
        if (cancelled || !course) return;
        addItem({
          id: `course-${course.id}`,
          title: course.title,
          description: course.description,
          price: course.price ?? 0,
          gst_rate: course.gst_rate ?? 18,
          original_price: course.original_price ?? null,
          category: course.category ?? null,
          subcategory: null,
          thumbnail_url: course.thumbnail_url ?? null,
          images: null,
          rating: course.rating ?? null,
          total_reviews: course.total_reviews ?? null,
          badge: null,
          features: null,
          in_stock: true,
          is_course: true,
          course_id: course.id,
        });
      })
      .catch(() => {
        /* non-fatal — the customer can still browse the store */
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseParam]);

  // ── Saved addresses ───────────────────────────────────────────────────────
  const loadAddresses = useCallback(
    async (preferId?: string) => {
      if (!user) {
        setAddresses([]);
        setAddressesLoading(false);
        return;
      }
      setAddressesLoading(true);
      const rows = await listAddresses(user.id);
      setAddresses(rows);
      setSelectedAddressId((current) => {
        if (preferId && rows.some((r) => r.id === preferId)) return preferId;
        if (current && rows.some((r) => r.id === current)) return current;
        return rows.find((r) => r.is_default)?.id ?? rows[0]?.id ?? null;
      });
      setAddressesLoading(false);
    },
    [user],
  );

  useEffect(() => {
    if (authLoading) return;
    loadAddresses();
  }, [authLoading, loadAddresses]);

  // ── Live Shiprocket rate for the selected PIN code ────────────────────────
  const pincode = selectedAddress?.pincode ?? "";
  const weightKg = useMemo(() => totalWeightKg(items), [items]);

  useEffect(() => {
    if (!needsDelivery || !/^\d{6}$/.test(pincode)) {
      setRate(null);
      setRateLoading(false);
      return;
    }

    let cancelled = false;
    setRateLoading(true);

    fetchShiprocketRate({ pincode, weightKg, declaredValue: Math.max(subtotal, 1) })
      .then((result) => {
        if (!cancelled) setRate(result);
      })
      .finally(() => {
        if (!cancelled) setRateLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pincode, weightKg, subtotal, needsDelivery]);

  const quote = useMemo(
    () =>
      resolveShippingQuote({
        hasPhysical: needsDelivery,
        subtotal,
        rate,
        settings,
        state: selectedAddress?.state,
      }),
    [needsDelivery, subtotal, rate, settings, selectedAddress?.state],
  );

  // Delivery is only real once we know where the parcel is going. Before an
  // address is picked, the fallback flat fee would otherwise appear as a firm
  // charge and then change — so hold it out of the total until step 2.
  const destinationKnown = /^\d{6}$/.test(selectedAddress?.pincode ?? "");
  // A default address auto-selects on load, so a PIN code can exist before the
  // customer has chosen anything. Delivery still doesn't belong on the cart
  // step — it is only settled once they reach (and confirm) the address step.
  const deliveryPending = needsDelivery && (step === "cart" || !destinationKnown || rateLoading);

  const totals = useMemo(
    () =>
      computeTotals({
        items,
        discount: promo.status === "applied" ? promo.amount : 0,
        shippingFee: deliveryPending ? 0 : quote.fee,
      }),
    [items, promo, quote.fee, deliveryPending],
  );

  // ── Promo code ────────────────────────────────────────────────────────────
  const applyPromo = async (raw: string) => {
    const code = raw.trim().toUpperCase();
    if (!code) return;
    setApplyingPromo(true);

    const courseIds = items.filter((i) => i.is_course).map((i) => i.course_id ?? i.id);
    const productIds = items.filter((i) => !i.is_course).map((i) => i.id);

    try {
      const res = await apiClient.post<{
        valid: boolean;
        coupon_id: string;
        code: string;
        discount_amount: number;
        final_amount: number;
      }>("/coupons/validate", {
        code,
        order_amount: subtotal,
        course_ids: courseIds.length ? courseIds : undefined,
        product_ids: productIds.length ? productIds : undefined,
      });

      if (res.data?.valid) {
        setPromo({
          status: "applied",
          code: res.data.code || code,
          amount: res.data.discount_amount,
          label: `${res.data.code || code} applied`,
          couponId: res.data.coupon_id,
        });
        toast.success(`${code} applied`);
      } else {
        setPromo({ status: "error", message: "Invalid coupon code" });
      }
    } catch (backendErr: any) {
      const msg = Array.isArray(backendErr?.message)
        ? backendErr.message.join(", ")
        : (backendErr?.message || "Could not check that code. Try again.");
      setPromo({ status: "error", message: msg });
    } finally {
      setApplyingPromo(false);
    }
  };

  // ── Address actions ───────────────────────────────────────────────────────
  const saveAddress = async (
    address: ShippingAddress,
    makeDefault: boolean,
    editingId: string | null,
  ): Promise<boolean> => {
    if (!user) {
      toast.error("Sign in to save an address");
      return false;
    }

    const result = editingId
      ? await updateAddress(editingId, user.id, address, makeDefault)
      : await createAddress(user.id, address, makeDefault);

    if (result.error || !result.address) {
      toast.error(result.error ?? "Could not save that address");
      return false;
    }

    await loadAddresses(result.address.id);
    toast.success(editingId ? "Address updated" : "Address saved");
    return true;
  };

  const removeAddress = async (id: string) => {
    const error = await deleteAddressRow(id);
    if (error) {
      toast.error(error);
      return;
    }
    setSelectedAddressId((current) => (current === id ? null : current));
    await loadAddresses();
    toast.success("Address removed");
  };

  // ── Step 1 → 2 ────────────────────────────────────────────────────────────
  const continueFromCart = async () => {
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    if (!user) {
      toast.error("Please sign in to continue");
      navigate({ to: "/login", search: { redirect: "/checkout" } });
      return;
    }

    setAdvancing(true);
    const soldOut = await findSoldOutItem();
    setAdvancing(false);

    if (soldOut) {
      toast.error(`"${soldOut}" just went out of stock. Remove it to continue.`);
      return;
    }
    goToStep("address");
  };

  // ── Step 2 → 3 ────────────────────────────────────────────────────────────
  const continueFromAddress = () => {
    if (!selectedAddress) {
      toast.error(needsDelivery ? "Choose a delivery address" : "Add your billing details");
      return;
    }
    const problem = validateAddress(selectedAddress);
    if (problem) {
      toast.error(problem);
      return;
    }
    if (rateLoading) {
      toast.info("Still checking delivery for this PIN code…");
      return;
    }
    goToStep("payment");
  };

  /** Returns the title of the first out-of-stock item, or null. */
  const findSoldOutItem = async (): Promise<string | null> => {
    const productIds = items.filter((i) => !i.is_course).map((i) => i.id);
    if (productIds.length === 0) return null;

    const rows = await productService.getProductsByIds(productIds);
    const soldOut = rows.find(
      (p) => p.in_stock === false || (p.stock_quantity !== -1 && p.stock_quantity !== undefined && p.stock_quantity <= 0),
    );
    return soldOut?.title ?? null;
  };

  // ── Pay ───────────────────────────────────────────────────────────────────
  const handlePay = async () => {
    if (paying) return;
    if (!user || !selectedAddress) return;

    const hasCourses = items.some((i) => i.is_course);
    const hasPhysical = items.some((i) => !i.is_course);

    if (hasCourses) {
      if (!hasPhysical) {
        toast.error("Digital courses require the separate course enrollment flow. Please enroll directly on the course page.");
      } else {
        toast.error("Your cart contains both courses and physical products. The store payment flow currently supports physical products only. Please remove courses to proceed with store checkout.");
      }
      return;
    }

    setPaying(true);
    try {
      // Re-check stock immediately before charging: a product can sell out
      // between reviewing the cart and confirming payment.
      const soldOut = await findSoldOutItem();
      if (soldOut) {
        toast.error(`"${soldOut}" just went out of stock. Remove it to continue.`);
        goToStep("cart");
        setPaying(false);
        return;
      }

      const shipping: ShippingAddress = {
        ...selectedAddress,
        email: selectedAddress.email || user.email || "",
      };

      await runRazorpayCheckout({
        items,
        shipping,
        userEmail: shipping.email,
        userName: shipping.full_name,
        userPhone: shipping.phone.replace(/\s+/g, ""),
        couponCode: promo.status === "applied" ? promo.code : undefined,
        couponId: promo.status === "applied" ? promo.couponId : undefined,
        discountAmount: totals.discount,
        taxAmount: totals.tax,
        shippingFee: totals.shippingFee,
        totalAmount: totals.total,
        courier: quote.courier,
        userId: user.id,
        onAmountAdjusted: (serverAmount) => {
          toast.warning(`Order total updated to ₹${serverAmount} by our server.`);
        },
        onSuccess: async (razorpayOrderId, _razorpayPaymentId, verification) => {
          // Backend (6) fulfills order, order_items, inventory, and invoice atomically in POST /payments/verify
          const createdOrder = verification?.order ?? null;
          const finalOrderId = createdOrder?.id ? String(createdOrder.id) : razorpayOrderId;
          const finalTotal = createdOrder?.total_amount ? Number(createdOrder.total_amount) : totals.total;

          navigate({
            to: "/payment-success",
            search: { order_id: finalOrderId, total: finalTotal },
          });
          clear();
        },
      });
    } catch (err) {
      const reason = err instanceof Error ? err.message : "Payment could not be completed.";
      if (reason === "Payment cancelled") {
        toast.info("Payment cancelled — your cart is still here.");
      } else {
        toast.error(reason);
        navigate({ to: "/payment-failed", search: { reason, order_id: "" } });
      }
    } finally {
      setPaying(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-[32px] w-[32px] animate-spin rounded-full border-4 border-turquoise border-t-transparent" />
      </div>
    );
  }

  const addressReady = Boolean(selectedAddress && !validateAddress(selectedAddress));

  return (
    <div className="flex min-h-screen w-full flex-col bg-background md:flex-row">
      <AppSidebar />
      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-[1296px] px-4 py-6 sm:px-6 lg:py-10">
          <CheckoutSteps current={step} onSelect={goToStep} />

          <div className="mt-6 flex flex-wrap items-baseline justify-between gap-3">
            <h1 className="font-display text-4xl font-bold text-foreground md:text-5xl">
              {step === "cart" ? "Your cart" : "Checkout"}
              {step === "cart" && items.length > 0 && (
                <span className="ml-3 align-middle font-sans text-lg font-medium text-slate">
                  ({items.reduce((n, i) => n + i.qty, 0)}{" "}
                  {items.reduce((n, i) => n + i.qty, 0) === 1 ? "item" : "items"})
                </span>
              )}
            </h1>
            <Link
              to="/store"
              className="focus-ring inline-flex items-center gap-1.5 text-sm font-semibold text-teal hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden /> Continue shopping
            </Link>
          </div>

          {items.length === 0 ? (
            <div className="mt-[32px] rounded-[24px] border-2 border-line bg-card">
              <EmptyCart />
            </div>
          ) : (
            <div className="mt-[32px]">
              {/* ── Step 1: review the cart ───────────────────────────────── */}
              {step === "cart" && (
                <div className="grid items-start gap-[32px] lg:grid-cols-[minmax(0,1fr)_380px]">
                  <CartItemsList items={items} onQty={setQty} onRemove={removeItem} />

                  <div className="lg:sticky lg:top-6">
                    <CartTotalsCard
                      totals={totals}
                      quote={quote}
                      quoteLoading={rateLoading}
                      needsDelivery={needsDelivery}
                      deliveryPending={deliveryPending}
                      promo={promo}
                      onApplyPromo={applyPromo}
                      onRemovePromo={() => setPromo({ status: "idle" })}
                      applyingPromo={applyingPromo}
                    >
                      <PrimaryButton onClick={continueFromCart} loading={advancing} fullWidth>
                        {needsDelivery ? "Continue to address" : "Continue"}
                      </PrimaryButton>
                    </CartTotalsCard>
                  </div>
                </div>
              )}

              {step !== "cart" && (
                <div className="grid items-start gap-[32px] lg:grid-cols-[minmax(0,1fr)_380px]">
                  <div className="min-w-0 space-y-6">
                    {/* ── Step 2: choose where it ships ─────────────────────────── */}
                    {step === "address" && (
                      <>
                        <AddressBook
                          addresses={addresses}
                          selectedId={selectedAddressId}
                          onSelect={setSelectedAddressId}
                          onSave={saveAddress}
                          onDelete={removeAddress}
                          loading={addressesLoading}
                          quote={quote}
                          quoteLoading={rateLoading}
                          needsDelivery={needsDelivery}
                        />

                        {!addressReady && (
                          <p className="text-sm font-semibold text-slate">
                            {addresses.length === 0
                              ? "Add an address above to continue."
                              : "Select an address to continue."}
                          </p>
                        )}

                        <StepFooter
                          total={totals.total}
                          totalLabel={deliveryPending ? "Total before delivery" : "Total"}
                        >
                          <SecondaryButton onClick={() => goToStep("cart")}>Back</SecondaryButton>
                          <PrimaryButton onClick={continueFromAddress} disabled={!addressReady}>
                            Continue to payment
                          </PrimaryButton>
                        </StepFooter>
                      </>
                    )}

                    {/* ── Step 3: pay ───────────────────────────────────────────── */}
                    {step === "payment" && (
                      <>
                        {selectedAddress && (
                          <section className="rounded-[20px] border-2 border-line bg-card p-5">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-teal">
                                  {needsDelivery ? "Delivering to" : "Billing to"}
                                </p>
                                <p className="mt-1 font-display text-lg font-semibold text-foreground">
                                  {selectedAddress.full_name}
                                </p>
                                <p className="text-[15px] text-slate">
                                  {selectedAddress.city}, {selectedAddress.state} —{" "}
                                  {selectedAddress.pincode}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => goToStep("address")}
                                className="focus-ring min-h-11 shrink-0 rounded-full px-3 text-sm font-semibold text-teal hover:underline"
                              >
                                Change
                              </button>
                            </div>
                          </section>
                        )}

                        <PaymentSection totals={totals} needsDelivery={needsDelivery} />

                        <div className="space-y-5 pt-4">
                          <SlideToPay
                            amount={totals.total}
                            onComplete={handlePay}
                            loading={paying}
                            disabled={!addressReady || items.length === 0}
                            disabledReason="Complete the steps above"
                          />
                          <div className="flex justify-center">
                            <SecondaryButton onClick={() => goToStep("address")} disabled={paying}>
                              Back
                            </SecondaryButton>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  <div className="lg:sticky lg:top-6">
                    <OrderMiniSummary
                      items={items}
                      totals={totals}
                      needsDelivery={needsDelivery}
                      deliveryPending={deliveryPending}
                      onEdit={() => goToStep("cart")}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// ─── Footer & buttons ────────────────────────────────────────────────────────

function StepFooter({
  total,
  totalLabel,
  children,
}: {
  total: number;
  totalLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-t-2 border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-semibold text-slate">{totalLabel}</p>
        <p className="font-display text-3xl font-bold text-foreground">{formatPrice(total)}</p>
      </div>
      <div className="flex items-center gap-3">{children}</div>
    </div>
  );
}

function PrimaryButton({
  onClick,
  children,
  loading,
  disabled,
  fullWidth,
}: {
  onClick: () => void;
  children: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading || disabled}
      className={cn(
        "focus-ring inline-flex min-h-14 items-center justify-center gap-2 rounded-full border-2 border-navy bg-orange px-7 font-display text-lg font-semibold text-navy shadow-btn btn-press disabled:cursor-not-allowed disabled:border-line disabled:bg-cloud disabled:text-slate disabled:shadow-none",
        fullWidth ? "w-full" : "flex-1 sm:flex-none",
      )}
    >
      {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : null}
      {children}
      {!loading && <ArrowRight className="h-5 w-5" aria-hidden />}
    </button>
  );
}

function SecondaryButton({
  onClick,
  children,
  disabled,
}: {
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="focus-ring inline-flex min-h-14 items-center justify-center gap-2 rounded-full border-2 border-navy bg-card px-6 font-display text-lg font-semibold text-foreground hover:bg-cloud disabled:opacity-50 dark:border-line"
    >
      <ArrowLeft className="h-5 w-5" aria-hidden />
      {children}
    </button>
  );
}