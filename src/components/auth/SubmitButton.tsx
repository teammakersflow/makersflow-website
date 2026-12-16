import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function SubmitButton({
  loading = false,
  loadingText,
  children,
  className,
  disabled,
  onClick,
  type = "submit",
}: {
  loading?: boolean;
  loadingText?: string;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  type?: "submit" | "button" | "reset";
  [extra: string]: unknown;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      aria-busy={loading}
      className={cn(
        "flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border-2 border-navy bg-orange px-6 font-display text-lg font-semibold text-navy shadow-btn btn-press focus-ring",
        "disabled:cursor-not-allowed disabled:border-line disabled:bg-cloud disabled:text-slate disabled:shadow-none disabled:transform-none",
        className,
      )}
    >
      {loading ? (
        <>
          <Loader2 className="size-5 animate-spin" aria-hidden="true" />
          {loadingText ?? "Please wait…"}
        </>
      ) : (
        children
      )}
    </button>
  );
}
