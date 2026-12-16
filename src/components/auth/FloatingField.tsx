import * as React from "react";
import { AlertCircle, Check, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

type BaseProps = {
  label: string;
  error?: string;
  id: string;
  className?: string;
  /** Show a green check when the field's value is valid */
  valid?: boolean;
};

type InputProps = BaseProps & React.InputHTMLAttributes<HTMLInputElement> & { as?: "input" };
type SelectProps = BaseProps &
  React.SelectHTMLAttributes<HTMLSelectElement> & {
    as: "select";
    children: React.ReactNode;
  };

export type FloatingFieldProps = InputProps | SelectProps;

export const FloatingField = React.forwardRef<HTMLInputElement | HTMLSelectElement, FloatingFieldProps>((props, ref) => {
  const { label, error, id, className, valid, ...rest } = props as BaseProps & Record<string, unknown>;
  const isSelect = (props as SelectProps).as === "select";
  const isPassword = !isSelect && (props as InputProps).type === "password";
  const [showPassword, setShowPassword] = React.useState(false);
  const describedBy = error ? `${id}-error` : undefined;

  const fieldClasses = cn(
    "min-h-12 w-full rounded-xl border-2 bg-card px-4 text-base text-foreground placeholder:text-slate input-ring transition-[border-color,box-shadow] duration-150",
    error ? "border-peach-ink" : "border-line",
    (isPassword || valid) && "pr-12",
    isSelect && "appearance-none cursor-pointer",
  );

  const { as: _as, children, type, ...fieldRest } = rest as Record<string, unknown> & { as?: string; children?: React.ReactNode; type?: string };

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-semibold text-foreground">{label}</label>
      <div className="relative">
        {isSelect ? (
          <select id={id} ref={ref as React.Ref<HTMLSelectElement>} aria-invalid={!!error} aria-describedby={describedBy}
            className={fieldClasses} {...(fieldRest as React.SelectHTMLAttributes<HTMLSelectElement>)}>
            {children}
          </select>
        ) : (
          <input id={id} ref={ref as React.Ref<HTMLInputElement>} aria-invalid={!!error} aria-describedby={describedBy}
            type={isPassword && showPassword ? "text" : type}
            className={fieldClasses} {...(fieldRest as React.InputHTMLAttributes<HTMLInputElement>)} />
        )}
        {isPassword && (
          <button type="button" onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}
            className="absolute right-1 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-slate hover:text-foreground focus-ring">
            {showPassword ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
          </button>
        )}
        {valid && !isPassword && !error && (
          <span className="pointer-events-none absolute right-3.5 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full bg-sprout text-sprout-ink animate-in fade-in zoom-in-75 duration-200">
            <Check className="size-4" strokeWidth={3} aria-hidden="true" />
          </span>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="flex items-center gap-1.5 text-[13px] font-semibold text-peach-ink">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />{error}
        </p>
      )}
    </div>
  );
});
FloatingField.displayName = "FloatingField";
