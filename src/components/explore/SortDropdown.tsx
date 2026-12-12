import { ArrowUpDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SORTS, type SortValue } from "@/lib/explore-data";

export function SortDropdown({
  value,
  onChange,
}: {
  value: SortValue;
  onChange: (v: SortValue) => void;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as SortValue)}>
      <SelectTrigger className="min-h-11 w-[180px] gap-2 rounded-full border-2 border-navy bg-card px-4 font-display text-sm font-semibold shadow-btn">
        <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="rounded-xl">
        {SORTS.map((s) => (
          <SelectItem key={s.value} value={s.value} className="rounded-lg text-sm font-medium">
            {s.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
