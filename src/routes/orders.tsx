import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ShoppingBag,
  Package,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  CreditCard,
  RefreshCw,
  Download,
  ExternalLink,
  Share2,
  Truck,
  CheckCircle2,
  MapPin,
  Clock,
} from "lucide-react";
import { shareItem } from "@/lib/share-utils";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { orderService } from "@/lib/orderService";
import { toast } from "sonner";
import { courseService } from "@/lib/courseService";
import { productService } from "@/lib/productService";
import { enrollmentService } from "@/lib/enrollmentService";
import { formatPrice } from "@/lib/store-data";
import { cn } from "@/lib/utils";
import {
  fetchSellerSettings,
  generateInvoiceNumber,
  buildInvoiceHtml,
  type InvoiceLineItem,
  type InvoiceAddress,
  type InvoiceData,
} from "@/lib/invoice-utils";

/**
 * Order tracking stages — identical to TRACKING_STEPS in the mobile app
 * (artifacts/mobile/app/store/orders.tsx). Keep the two in sync.
 */
const TRACKING_STEPS = [
  { key: "pending", label: "Order Placed" },
  { key: "paid", label: "Payment Confirmed" },
  { key: "packed", label: "Packed" },
  { key: "shipped", label: "Shipped" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
] as const;

/** Mirror of normalizeStatus() in the mobile app. */
function normalizeStatus(raw: string | undefined): string {
  const s = (raw ?? "").toLowerCase().replace(/ /g, "_");
  if (s === "delivered" || s === "completed") return "delivered";
  if (s === "out_for_delivery") return "out_for_delivery";
  if (s === "shipped") return "shipped";
  if (s === "packed") return "packed";
  if (s === "paid") return "paid";
  if (s.includes("refund") || s === "cancelled" || s === "failed") return "cancelled";
  return "pending";
}

/** Index of the furthest reached step, or 0 when unknown. */
function currentStepIndex(status: string | undefined): number {
  const normalized = normalizeStatus(status);
  const idx = TRACKING_STEPS.findIndex((s) => s.key === normalized);
  return idx === -1 ? 0 : idx;
}

/**
 * Resolve an order's tracking/AWB code across every column the stack uses.
 * Admin and the mobile app both write `tracking_number`; older rows may carry
 * `awb_code` or a nested `shipping_details.awb_code`.
 */
function trackingCode(order: unknown): string | null {
  const o = order as Record<string, any>;
  return (
    o?.tracking_number ||
    o?.awb_code ||
    o?.shipping_details?.awb_code ||
    o?.shipping_details?.tracking_number ||
    null
  );
}

export const Route = createFileRoute("/orders")({
  head: () => ({ meta: [{ title: "My Orders — MakersFlow" }] }),
  component: OrdersPage,
});

// ── Types ──────────────────────────────────────────────────────────────────

type OrderItem = {
  id: string;
  title: string;
  price: number;
  qty: number;
  is_course: boolean;
  course_id?: string;
};
type Order = {
  id: string;
  user_id?: string;
  total_amount: number;
  status: string;
  razorpay_order_id: string | null;
  razorpay_payment_id?: string | null;
  coupon_code: string | null;
  discount_amount: number;
  tax_amount: number;
  items: OrderItem[];
  created_at: string;
  shipping_address?: any;
  tracking_number?: string | null;
};
type CoursePurchase = {
  id: string;
  user_id?: string;
  course_id: string;
  amount_paid: number;
  currency?: string;
  status: string;
  purchased_at: string;
  razorpay_payment_id: string | null;
  courses?: { title: string; thumbnail_url: string | null } | null;
};
type Payment = {
  id: string;
  user_id?: string;
  amount: number;
  status: string;
  razorpay_payment_id: string | null;
  coupon_code: string | null;
  discount_amount: number;
  tax_amount: number;
  created_at: string;
};
type Refund = {
  id: string;
  amount: number;
  status: string;
  reason: string | null;
  created_at: string;
  razorpay_refund_id: string | null;
};
type Invoice = {
  id: string;
  invoice_number: string;
  total_amount: number;
  order_id: string | null;
};

const STATUS_STYLES: Record<string, string> = {
  paid: "bg-sprout text-sprout-ink",
  pending: "bg-butter text-butter-ink",
  failed: "bg-peach text-peach-ink",
  shipped: "bg-ice text-ice-ink",
  delivered: "bg-mint text-mint-ink",
  cancelled: "bg-cloud text-foreground border border-line",
  active: "bg-sprout text-sprout-ink",
  revoked: "bg-peach text-peach-ink",
  refunded: "bg-cloud text-foreground border border-line",
  refund_requested: "bg-butter text-butter-ink",
  captured: "bg-sprout text-sprout-ink",
  processing: "bg-ice text-ice-ink",
  completed: "bg-sprout text-sprout-ink",
};

// ── Order card ─────────────────────────────────────────────────────────────

function OrderCard({
  order,
  invoice,
  onInvoiceGenerated,
  onRefundRequested,
}: {
  order: Order;
  invoice?: Invoice;
  onInvoiceGenerated?: (inv: Invoice) => void;
  onRefundRequested?: (orderId: string, reason: string) => Promise<void>;
}) {
  const [expanded, setExpanded] = useState(false);
  const [refunding, setRefunding] = useState(false);
  const items: OrderItem[] = Array.isArray(order.items) ? order.items : [];

  const downloadInvoice = async (existingInv?: Invoice) => {
    let finalInv = existingInv;

    // If no cached invoice or invoice has temporary prefix, generate real sequential INV/YYYY-YY/XXXXX
    if (!finalInv || !finalInv.invoice_number || finalInv.invoice_number.startsWith("INV-")) {
      const realSeqNumber = await generateInvoiceNumber();
      finalInv = {
        id: order.id,
        invoice_number: realSeqNumber,
        total_amount: order.total_amount,
        order_id: order.id,
      };

      if (onInvoiceGenerated && finalInv) {
        onInvoiceGenerated(finalInv);
      }
    }

    const seller = await fetchSellerSettings();

    // Fetch real hsn_code from DB for courses/products if missing on order items
    const courseIds = items
      .filter((i: any) => i.is_course && (i.course_id || i.id))
      .map((i: any) => i.course_id || i.id);
    const productIds = items.filter((i: any) => !i.is_course && i.id).map((i: any) => i.id);

    const hsnMap = new Map<string, string>();
    if (courseIds.length > 0) {
      const cRows = await courseService.getCoursesByIds(courseIds);
      cRows?.forEach((r: any) => {
        if (r.hsn_code) hsnMap.set(String(r.id), r.hsn_code);
      });
    }
    if (productIds.length > 0) {
      const pRows = await productService.getProductsByIds(productIds);
      pRows?.forEach((r: any) => {
        if (r.hsn_code) hsnMap.set(String(r.id), r.hsn_code);
      });
    }

    const invoiceItems: InvoiceLineItem[] = items.map((item: any) => {
      const itemId = String(item.course_id || item.id || "");
      const dbHsn = hsnMap.get(itemId);
      const fallbackHsn = item.is_course ? "999294" : "84733099";
      const hsnSac = item.hsn_code || item.hsnSac || dbHsn || fallbackHsn;

      return {
        description: item.title || item.name || "MakersFlow Product",
        hsnSac,
        isService: !!item.is_course,
        quantity: item.qty || item.quantity || 1,
        unitPrice: Number(item.price || 0),
        discountAmount: 0,
        gstRate: Number(item.gst_rate ?? 18),
      };
    });

    const shippingAddr: InvoiceAddress | undefined = (order as any).shipping_address
      ? {
          name:
            (order as any).shipping_address.name ||
            (order as any).shipping_address.full_name ||
            "Customer",
          line1:
            (order as any).shipping_address.line1 ||
            (order as any).shipping_address.address ||
            "Address",
          line2: (order as any).shipping_address.line2 || "",
          city: (order as any).shipping_address.city || "City",
          state: (order as any).shipping_address.state || "Andhra Pradesh",
          pincode:
            (order as any).shipping_address.pincode ||
            (order as any).shipping_address.postal_code ||
            "",
          phone: (order as any).shipping_address.phone || "",
        }
      : undefined;

    const billingAddr: InvoiceAddress = shippingAddr || {
      name: "Customer",
      line1: "Online Order",
      city: "Visakhapatnam",
      state: "Andhra Pradesh",
      pincode: "530001",
    };

    const invoiceData: InvoiceData = {
      invoiceNumber: finalInv.invoice_number,
      invoiceDate: new Date(order.created_at || Date.now()),
      paymentId: (order as any).razorpay_payment_id || order.id,
      items:
        invoiceItems.length > 0
          ? invoiceItems
          : [
              {
                description: "MakersFlow Order",
                hsnSac: "999294",
                isService: true,
                quantity: 1,
                unitPrice: Number(finalInv.total_amount || order.total_amount),
                discountAmount: Number(order.discount_amount || 0),
                gstRate: 18,
              },
            ],
      billingAddress: billingAddr,
      shippingAddress: shippingAddr,
      shippingFee: 0,
      couponCode: order.coupon_code || undefined,
      totalDiscount: Number(order.discount_amount || 0),
    };

    const html = buildInvoiceHtml(invoiceData, seller);
    const win = window.open("", "_blank");
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 250);
    }
  };

  return (
    <div className="overflow-hidden rounded-[20px] border-2 border-navy bg-card dark:border-line">
      <div
        className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 cursor-pointer hover:bg-cloud/30 transition-colors"
        onClick={() => setExpanded((e) => !e)}
      >
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mint">
            <Package className="h-5 w-5 text-teal" />
          </div>
          <div>
            <p className="font-display text-base font-semibold text-foreground">
              {/* FIX: the app prints the full id; truncating to 8 chars here
                  meant support could not match a web order to an app order. */}
              Order #{order.id.toUpperCase()}
            </p>
            <p className="text-xs text-slate">
              {new Date(order.created_at).toLocaleString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {(order.status === "paid" || order.status === "completed") && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                downloadInvoice(invoice);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-line bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-cloud transition-colors"
            >
              <Download className="h-3.5 w-3.5" /> Invoice
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              shareItem({
                title: `Order #${order.id.toUpperCase()} — MakersFlow`,
                text: `Order total: ${formatPrice(order.total_amount)}`,
                url: window.location.href,
              });
            }}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-line bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-cloud transition-colors"
            title="Share order summary"
          >
            <Share2 className="h-3.5 w-3.5" /> Share
          </button>
          <span
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold capitalize",
              STATUS_STYLES[order.status] ?? "bg-cloud text-slate",
            )}
          >
            {order.status}
          </span>
          <span className="font-display text-lg font-bold text-foreground">
            {formatPrice(order.total_amount)}
          </span>
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-slate" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate" />
          )}
        </div>
      </div>
      {expanded && (
        <div className="border-t border-line px-5 py-4 space-y-4">
          {/* Delivery Tracking Stepper for Physical Product Orders */}
          {items.some((i) => !i.is_course) && (
            <div className="rounded-xl border border-line bg-cloud/30 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate">
                <span className="flex items-center gap-1.5">
                  <Truck className="h-4 w-4 text-teal" /> Delivery Status
                </span>
                <span className="text-teal font-bold capitalize">{order.status}</span>
              </div>
              {/* ── FIX ────────────────────────────────────────────────────
                  The web showed four steps (Placed / Shipped / Out for Delivery
                  / Delivered) while the mobile app showed six (Order Placed /
                  Payment Confirmed / Packed / Shipped / Out for Delivery /
                  Delivered). The same order therefore looked like it was at a
                  different stage depending on the device. These are now the
                  identical six steps, driven by the same normaliseStatus() map
                  the app uses in app/store/orders.tsx. */}
              <div className="grid grid-cols-3 gap-2 pt-1 sm:grid-cols-6">
                {TRACKING_STEPS.map((step, idx) => {
                  const activeIdx = currentStepIndex(order.status);
                  const done = idx <= activeIdx;
                  return (
                    <div key={step.key} className="flex flex-col items-center gap-1 text-center">
                      <div
                        className={cn(
                          "grid h-7 w-7 place-items-center rounded-full text-xs font-bold transition-all",
                          done
                            ? "border-2 border-navy bg-turquoise text-navy"
                            : "border-2 border-line bg-cloud text-slate",
                        )}
                      >
                        {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                      </div>
                      <span
                        className={cn(
                          "text-[11px] font-medium leading-tight",
                          done ? "text-foreground font-semibold" : "text-slate",
                        )}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Shiprocket Live Tracking Metadata Display */}
              {trackingCode(order) && (
                <div className="mt-3 rounded-lg border border-line/80 bg-background p-3 text-xs flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="font-semibold text-foreground">
                      Courier:{" "}
                      {(order as any).courier_name ||
                        (order as any).shipping_details?.courier ||
                        "Shiprocket Express"}
                    </p>
                    <p className="font-mono text-slate">AWB: {trackingCode(order)}</p>
                  </div>
                  <a
                    href={
                      (order as any).tracking_url ||
                      `https://shiprocket.co/tracking/${trackingCode(order)}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-mint px-3 py-1.5 text-xs font-semibold text-teal hover:bg-mint transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Track Live Package
                  </a>
                </div>
              )}
            </div>
          )}

          <div className="space-y-2">
            {items.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[10px] font-bold uppercase",
                      item.is_course ? "bg-mint text-teal" : "bg-cloud text-slate",
                    )}
                  >
                    {item.is_course ? "Course" : "Product"}
                  </span>
                  <span className="font-medium text-foreground">{item.title}</span>
                  {item.qty > 1 && <span className="text-slate">× {item.qty}</span>}
                </div>
                <span className="font-semibold">{formatPrice(item.price * item.qty)}</span>
              </div>
            ))}
          </div>
          <div className="rounded-xl bg-cloud/40 p-3 space-y-1.5 text-sm">
            {order.discount_amount > 0 && (
              <div className="flex justify-between text-sprout-ink">
                <span>Coupon {order.coupon_code && `(${order.coupon_code})`}</span>
                <span>−{formatPrice(order.discount_amount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate">GST</span>
              <span>{formatPrice(order.tax_amount)}</span>
            </div>
            <div className="flex justify-between font-bold border-t border-line pt-1">
              <span>Total</span>
              <span>{formatPrice(order.total_amount)}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {(order.status === "paid" || order.status === "completed" || invoice) && (
              <button
                onClick={() => downloadInvoice(invoice)}
                className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-foreground hover:bg-cloud transition-colors cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Download Tax Invoice
              </button>
            )}
            {(order.status === "paid" ||
              order.status === "completed" ||
              order.status === "delivered") && (
              <button
                onClick={async () => {
                  const reason = window.prompt("Please enter the reason for your refund request:");
                  if (!reason || !reason.trim()) return;
                  try {
                    setRefunding(true);
                    if (onRefundRequested) {
                      await onRefundRequested(order.id, reason.trim());
                    } else {
                      await orderService.requestRefund(order.id, reason.trim());
                      toast.success("Refund request submitted successfully");
                    }
                  } catch (err: any) {
                    toast.error(err?.message || "Failed to submit refund request");
                  } finally {
                    setRefunding(false);
                  }
                }}
                disabled={refunding}
                className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-peach-ink hover:bg-peach transition-colors cursor-pointer"
              >
                <RefreshCw className={cn("h-3.5 w-3.5", refunding && "animate-spin")} />
                {refunding ? "Submitting..." : "Request Refund"}
              </button>
            )}
            {order.status === "refund_requested" && (
              <span className="flex items-center gap-1.5 rounded-lg bg-butter px-3 py-2 text-xs font-semibold text-butter-ink">
                <Clock className="h-3.5 w-3.5" /> Refund Under Review
              </span>
            )}
            {items
              .filter((i) => i.is_course && i.course_id)
              .map((item) => (
                <Link
                  key={item.course_id}
                  to="/course/$id"
                  params={{ id: String(item.course_id) }}
                  className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-teal hover:bg-cloud transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Go to {item.title}
                </Link>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────

type Tab = "orders" | "courses" | "payments" | "refunds";

function OrdersPage() {
  const { user, loading: authLoading } = useRequireAuth();
  const [tab, setTab] = useState<Tab>("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [courses, setCourses] = useState<CoursePurchase[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  const handleRefundRequested = async (orderId: string, reason: string) => {
    const updated = await orderService.requestRefund(orderId, reason);
    toast.success("Refund request submitted successfully");
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: "refund_requested" } : o)),
    );
    setRefunds((prev) => [
      {
        id: updated.refund_id || orderId,
        user_id: user?.id,
        amount: Number(updated.total_amount) || 0,
        status: "refund_requested",
        reason,
        razorpay_refund_id: null,
        created_at: new Date().toISOString(),
      },
      ...prev.filter((r) => (r as any).order_id !== orderId),
    ]);
  };

  useEffect(() => {
    if (!user) return;
    setLoading(true);

    Promise.all([orderService.getMyOrders(), enrollmentService.getMyEnrollments()])
      .then(([rawOrders, enrList]) => {
        const orderList: Order[] = (rawOrders ?? []).map((ord) => {
          let items: OrderItem[] = [];
          if (Array.isArray(ord.items)) {
            items = ord.items;
          } else if (typeof ord.items === "string") {
            try {
              items = JSON.parse(ord.items);
            } catch {
              items = [];
            }
          } else if (Array.isArray(ord.order_items)) {
            items = ord.order_items.map((oi: any) => ({
              id: String(oi.product_id || oi.id),
              title: oi.products?.title || "Product",
              price: Number(oi.unit_price) || 0,
              qty: Number(oi.quantity) || 1,
              is_course: false,
            }));
          }

          return {
            id: String(ord.id),
            user_id: ord.user_id,
            total_amount: Number(ord.total_amount) || 0,
            status: ord.status || "pending",
            razorpay_order_id: ord.razorpay_order_id ?? null,
            razorpay_payment_id: ord.razorpay_payment_id ?? null,
            coupon_code: ord.coupon_code ?? ord.promo_code ?? null,
            discount_amount: Number(ord.discount_amount) || 0,
            tax_amount: Number(ord.tax_amount) || 0,
            items,
            created_at: ord.created_at || new Date().toISOString(),
            shipping_address: ord.shipping_address,
            tracking_number: ord.tracking_number ?? null,
          };
        });

        setOrders(orderList);

        // Build course purchases from active enrollments + any course items in orders
        const courseMap = new Map<string, CoursePurchase>();

        (enrList ?? []).forEach((e) => {
          if (e.courses && !courseMap.has(String(e.course_id))) {
            courseMap.set(String(e.course_id), {
              id: e.id,
              user_id: user.id,
              course_id: String(e.course_id),
              amount_paid: Number(e.courses.price) || 0,
              currency: "INR",
              razorpay_payment_id: e.razorpay_order_id ?? null,
              status: e.completed_at ? "completed" : "active",
              purchased_at: e.enrolled_at || new Date().toISOString(),
              courses: {
                title: e.courses.title,
                thumbnail_url: e.courses.thumbnail_url ?? null,
              },
            });
          }
        });

        orderList.forEach((ord) => {
          ord.items?.forEach((it) => {
            if (it.is_course && it.course_id && !courseMap.has(String(it.course_id))) {
              courseMap.set(String(it.course_id), {
                id: `${ord.id}-${it.course_id}`,
                user_id: user.id,
                course_id: String(it.course_id),
                amount_paid: it.price * it.qty,
                currency: "INR",
                razorpay_payment_id: ord.razorpay_payment_id ?? null,
                status:
                  ord.status === "paid" || ord.status === "completed" || ord.status === "delivered"
                    ? "active"
                    : ord.status,
                purchased_at: ord.created_at,
                courses: {
                  title: it.title,
                  thumbnail_url: null,
                },
              });
            }
          });
        });

        setCourses(Array.from(courseMap.values()));

        // Payments: derived authoritatively from orders
        const derivedPayments: Payment[] = orderList.map((ord) => ({
          id: ord.id,
          user_id: user.id,
          amount: ord.total_amount,
          status:
            ord.status === "paid" || ord.status === "completed" || ord.status === "delivered"
              ? "captured"
              : ord.status,
          razorpay_payment_id: ord.razorpay_payment_id ?? ord.razorpay_order_id ?? ord.id,
          coupon_code: ord.coupon_code,
          discount_amount: ord.discount_amount,
          tax_amount: ord.tax_amount,
          created_at: ord.created_at,
        }));
        setPayments(derivedPayments);

        // Refunds: derived authoritatively from orders whose status is refund_requested or refunded
        const derivedRefunds: Refund[] = orderList
          .filter((ord) => ord.status === "refund_requested" || ord.status === "refunded")
          .map((ord) => ({
            id: (ord as any).refund_id || ord.id,
            user_id: user.id,
            amount: ord.total_amount,
            status: ord.status,
            reason: ord.status === "refund_requested" ? "Refund under review" : "Order refunded",
            razorpay_refund_id: (ord as any).refund_id ?? null,
            created_at: ord.created_at,
          }));
        setRefunds(derivedRefunds);

        // Invoices: initialized for orders
        const initialInvoices: Invoice[] = orderList.map((ord) => ({
          id: ord.id,
          invoice_number: `INV-${ord.id.slice(0, 8).toUpperCase()}`,
          total_amount: ord.total_amount,
          order_id: ord.id,
        }));
        setInvoices(initialInvoices);
      })
      .catch((err) => {
        console.error("[OrdersPage] Failed to fetch orders/enrollments:", err);
        toast.error("Failed to load your orders");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [user]);

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen w-full flex-col bg-background md:flex-row">
        <AppSidebar />
        <div className="grid flex-1 place-items-center">
          <div className="h-[32px] w-[32px] animate-spin rounded-full border-4 border-line border-t-turquoise" />
        </div>
      </div>
    );
  }

  const TABS = [
    { key: "orders" as Tab, label: "My Orders", icon: Package, count: orders.length },
    {
      key: "courses" as Tab,
      label: "Purchased Courses",
      icon: GraduationCap,
      count: courses.length,
    },
    { key: "payments" as Tab, label: "Payment History", icon: CreditCard, count: payments.length },
    { key: "refunds" as Tab, label: "Refund Status", icon: RefreshCw, count: refunds.length },
  ];

  return (
    <div className="flex min-h-screen w-full flex-col bg-background md:flex-row">
      <AppSidebar />
      <main className="min-w-0 flex-1 pb-24 md:pb-0">
        <div className="mx-auto max-w-[1040px] px-4 py-6 sm:px-6 lg:py-10">
          <header className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-teal">
              Purchase history
            </p>
            <h1 className="mt-1 font-display text-4xl font-bold text-foreground md:text-5xl">
              My orders
            </h1>
          </header>

          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Order sections"
            className="mb-6 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-cloud p-1.5"
          >
            {TABS.map((t) => {
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.key)}
                  className={cn(
                    "focus-ring flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors",
                    active
                      ? "bg-navy text-white dark:bg-turquoise dark:text-navy"
                      : "text-foreground hover:bg-card",
                  )}
                >
                  <t.icon className="h-4 w-4" aria-hidden />
                  {t.label}
                  {t.count > 0 && (
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-semibold",
                        active
                          ? "bg-turquoise text-navy dark:bg-navy dark:text-turquoise"
                          : "bg-card text-slate",
                      )}
                    >
                      {t.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Orders Tab */}
          {tab === "orders" &&
            (orders.length === 0 ? (
              <div className="rounded-[24px] border-2 border-dashed border-line p-[48px] text-center">
                <div className="mx-auto mb-4 grid h-[72px] w-[72px] place-items-center rounded-[20px] border-2 border-navy bg-peach">
                  <ShoppingBag className="h-[32px] w-[32px] text-peach-ink" aria-hidden />
                </div>
                <p className="font-display text-2xl font-semibold text-foreground">No orders yet</p>
                <p className="mt-1 text-[15px] text-slate">Kits you buy will show up here.</p>
                <Link
                  to="/store"
                  className="focus-ring mt-5 inline-flex min-h-12 items-center rounded-full border-2 border-navy bg-orange px-6 font-display text-base font-semibold text-navy shadow-btn btn-press"
                >
                  Browse kits
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    invoice={invoices.find((inv) => inv.order_id === order.id)}
                    onInvoiceGenerated={(inv) =>
                      setInvoices((prev) => [
                        ...prev.filter((i) => i.order_id !== inv.order_id),
                        inv,
                      ])
                    }
                    onRefundRequested={handleRefundRequested}
                  />
                ))}
              </div>
            ))}

          {/* Purchased Courses Tab */}
          {tab === "courses" &&
            (courses.length === 0 ? (
              <div className="rounded-[20px] border border-dashed border-line p-[64px] text-center">
                <GraduationCap className="mx-auto mb-3 h-10 w-10 text-slate" />
                <p className="font-semibold text-foreground">No courses purchased yet</p>
                <Link
                  to="/explore"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-orange px-5 py-2.5 text-sm font-semibold text-navy hover:bg-orange/90 transition-colors"
                >
                  Explore Courses
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {courses.map((cp) => (
                  <div
                    key={cp.id}
                    className="rounded-[20px] border border-line bg-card overflow-hidden shadow-sm"
                  >
                    {cp.courses?.thumbnail_url && (
                      <img
                        src={cp.courses.thumbnail_url}
                        alt={cp.courses.title}
                        className="h-36 w-full object-cover"
                      />
                    )}
                    <div className="p-4">
                      <p className="font-bold text-foreground">
                        {cp.courses?.title ?? "Unknown Course"}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-xs text-slate">
                        <span>
                          {new Date(cp.purchased_at).toLocaleString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 font-semibold capitalize",
                            STATUS_STYLES[cp.status] ?? "bg-cloud text-slate",
                          )}
                        >
                          {cp.status}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-xs text-slate">
                        <span>Paid: {formatPrice(cp.amount_paid)}</span>
                        {cp.razorpay_payment_id && (
                          <span className="font-mono truncate max-w-[120px]">
                            {cp.razorpay_payment_id}
                          </span>
                        )}
                      </div>
                      {cp.status === "active" && (
                        <Link
                          to="/course/$id"
                          params={{ id: String(cp.course_id) }}
                          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-mint py-2 text-xs font-semibold text-teal hover:bg-mint transition-colors"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Continue Learning
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))}

          {/* Payment History Tab */}
          {tab === "payments" &&
            (payments.length === 0 ? (
              <div className="rounded-[20px] border border-dashed border-line p-[64px] text-center">
                <CreditCard className="mx-auto mb-3 h-10 w-10 text-slate" />
                <p className="font-semibold text-foreground">No payment history</p>
              </div>
            ) : (
              <div className="rounded-[20px] border border-line bg-card overflow-hidden shadow-sm">
                <table className="w-full">
                  <thead className="bg-cloud/30 border-b border-line">
                    <tr>
                      <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate">
                        Payment ID
                      </th>
                      <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate">
                        Amount
                      </th>
                      <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate">
                        Coupon
                      </th>
                      <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate">
                        Status
                      </th>
                      <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate">
                        Date & Time
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p.id} className="border-t border-line hover:bg-cloud/20">
                        <td className="px-5 py-3 font-mono text-xs text-foreground">
                          {p.razorpay_payment_id ?? p.id.slice(0, 8)}
                        </td>
                        <td className="px-5 py-3 font-semibold text-foreground">
                          {formatPrice(p.amount)}
                        </td>
                        <td className="px-5 py-3 text-xs">
                          {p.coupon_code ? (
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-teal font-medium">
                                {p.coupon_code}
                              </span>
                              {p.discount_amount > 0 && (
                                <span className="text-sprout-ink font-semibold text-[11px]">
                                  (−{formatPrice(p.discount_amount)})
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
                              STATUS_STYLES[p.status] ?? "bg-cloud text-slate",
                            )}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-xs text-slate">
                          {new Date(p.created_at).toLocaleString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}

          {/* Refund Status Tab */}
          {tab === "refunds" &&
            (refunds.length === 0 ? (
              <div className="rounded-[20px] border border-dashed border-line p-[64px] text-center">
                <RefreshCw className="mx-auto mb-3 h-10 w-10 text-slate" />
                <p className="font-semibold text-foreground">No refund requests</p>
                <p className="mt-1 text-sm text-slate">Contact support to request a refund.</p>
                <a
                  href="mailto:team.makersflow@gmail.com?subject=Refund%20Request"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl border border-line bg-card px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-cloud transition-colors"
                >
                  Request Refund
                </a>
              </div>
            ) : (
              <div className="space-y-3">
                {refunds.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-[20px] border border-line bg-card p-5 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-foreground">
                        {formatPrice(r.amount)} refund
                      </p>
                      <p className="text-xs text-slate mt-0.5">{r.reason ?? "Admin initiated"}</p>
                      {r.razorpay_refund_id && (
                        <p className="font-mono text-xs text-slate mt-1">{r.razorpay_refund_id}</p>
                      )}
                      <p className="text-xs text-slate mt-1">
                        {new Date(r.created_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-semibold capitalize shrink-0",
                        STATUS_STYLES[r.status] ?? "bg-cloud text-slate",
                      )}
                    >
                      {r.status}
                    </span>
                  </div>
                ))}
              </div>
            ))}
        </div>
      </main>
    </div>
  );
}