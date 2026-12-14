import { useNavigate } from "@tanstack/react-router";
import { Check, Cpu, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useCart } from "@/lib/cart";
import { formatPrice, type Product } from "@/lib/store-data";
import { useAuth } from "@/integrations/supabase/auth";
import { AvailabilityChip } from "@/components/store/ProductCard";

/* MakersFlow redesign 2026 — kit quick view.
   Opens from the "Quick view" button on a kit card: photo, price,
   availability, what's in the box, Add to cart and a link to the full page. */

export function KitQuickView({
  product,
  onOpenChange,
}: {
  product: Product | null;
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();
  const { addItem, triggerBump } = useCart();
  const { user } = useAuth();
  const p = product;

  const goToDetails = () => {
    if (!p) return;
    onOpenChange(false);
    navigate({ to: "/store/$id", params: { id: p.id } });
  };

  const handleAdd = () => {
    if (!p || !p.in_stock) return;
    if (!user) {
      onOpenChange(false);
      navigate({ to: "/login", search: { redirect: "/store" } });
      return;
    }
    addItem(p);
    triggerBump();
    toast.success("Added to cart", {
      action: { label: "Checkout", onClick: () => navigate({ to: "/checkout" }) },
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={!!p} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl gap-0 overflow-hidden rounded-[24px] border-2 border-navy p-0 shadow-sticker-lg sm:rounded-[24px]">
        {p && (
          <div className="grid md:grid-cols-2">
            <div className="flex aspect-square items-center justify-center bg-mint md:aspect-auto">
              {p.thumbnail_url ? (
                <img src={p.thumbnail_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <Cpu className="h-20 w-20 text-mint-ink" strokeWidth={1.5} aria-hidden />
              )}
            </div>

            <div className="flex flex-col gap-4 p-6">
              <div className="flex flex-wrap gap-1.5 pr-10">
                <AvailabilityChip p={p} />
                {p.subcategory && (
                  <span className="rounded-full bg-cloud px-2.5 py-1 text-xs font-semibold leading-none text-slate">
                    {p.subcategory}
                  </span>
                )}
              </div>

              <DialogTitle className="font-display text-2xl font-semibold leading-tight text-foreground">
                {p.title}
              </DialogTitle>

              <div className="flex items-baseline gap-2">
                <span className="font-display text-3xl font-semibold text-foreground">
                  {p.price === 0 ? "Free" : formatPrice(p.price)}
                </span>
                {p.original_price && p.original_price > p.price && (
                  <span className="text-sm text-slate line-through">
                    {formatPrice(p.original_price)}
                  </span>
                )}
              </div>

              {p.description ? (
                <DialogDescription className="line-clamp-4 text-[15px] leading-relaxed text-slate">
                  {p.description}
                </DialogDescription>
              ) : (
                <DialogDescription className="sr-only">Kit details</DialogDescription>
              )}

              {p.features && p.features.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-foreground">What's in the box</h3>
                  <ul className="space-y-1.5">
                    {p.features.slice(0, 5).map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-sprout-ink"
                          strokeWidth={3}
                          aria-hidden
                        />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-auto flex flex-wrap gap-3 pt-2">
                {p.in_stock && !p.is_course && (
                  <button
                    type="button"
                    onClick={handleAdd}
                    className="focus-ring inline-flex min-h-12 flex-1 items-center justify-center rounded-full border-2 border-navy bg-orange px-6 font-display text-base font-semibold text-navy shadow-btn btn-press"
                  >
                    Add to cart
                  </button>
                )}
                <button
                  type="button"
                  onClick={goToDetails}
                  className="focus-ring inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-navy bg-card px-6 font-display text-base font-semibold text-navy hover:bg-cloud"
                >
                  View full details <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}