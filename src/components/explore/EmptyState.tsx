import { SearchX, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div role="status" className="sticker mx-auto flex max-w-md flex-col items-center px-6 py-12 text-center">
      <div className="grid size-20 place-items-center rounded-2xl border-2 border-navy bg-butter text-butter-ink">
        <SearchX className="size-10" aria-hidden />
      </div>
      <h2 className="mt-5 text-2xl font-bold">No courses found</h2>
      <p className="mt-2 text-body-slate dark:text-muted-foreground">
        Try a different search term, or clear your filters to see everything we offer.
      </p>
      <Button onClick={onReset} className="mt-6"><RotateCcw className="size-4" aria-hidden /> Reset filters</Button>
    </div>
  );
}
