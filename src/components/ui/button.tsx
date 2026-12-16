import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-display font-semibold cursor-pointer transition-[transform,box-shadow,background-color] duration-150 ease-out focus-visible:outline-3 focus-visible:outline-teal focus-visible:outline-offset-3 disabled:pointer-events-none disabled:bg-cloud disabled:text-slate disabled:shadow-none disabled:border-line [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // Primary: Maker Orange, navy text, navy border + offset shadow
        default: "bg-orange text-navy border-2 border-navy shadow-btn btn-press",
        primary: "bg-orange text-navy border-2 border-navy shadow-btn btn-press",
        hero: "bg-orange text-navy border-2 border-navy shadow-btn btn-press",
        // Secondary: white with navy border, no shadow
        secondary: "bg-card text-foreground border-2 border-navy dark:border-line hover:bg-cloud",
        outline: "bg-card text-foreground border-2 border-navy dark:border-line hover:bg-cloud",
        glass: "bg-card text-foreground border-2 border-navy dark:border-line hover:bg-cloud",
        // Brand: turquoise, for CTAs on navy sections
        brand: "bg-turquoise text-navy border-2 border-navy shadow-btn btn-press",
        accent: "bg-turquoise text-navy border-2 border-navy shadow-btn btn-press",
        // Text buttons
        ghost: "text-foreground hover:bg-cloud",
        text: "text-teal font-sans font-semibold hover:underline underline-offset-4",
        link: "text-teal font-sans font-semibold underline-offset-4 hover:underline",
        danger: "text-peach-ink font-sans font-semibold hover:underline underline-offset-4",
        destructive: "text-peach-ink font-sans font-semibold hover:underline underline-offset-4",
      },
      size: {
        default: "min-h-11 px-6 text-base",
        sm: "min-h-11 px-4 text-sm",
        lg: "min-h-12 px-7 text-lg",
        xl: "min-h-14 px-9 text-lg",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
