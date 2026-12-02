import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-sm font-semibold cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-[#16130F] text-[#F2ECE1] shadow-soft hover:bg-[#6E5A35]",
        destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-[#16130F]/25 bg-[#FAF6EE] text-[#16130F] shadow-sm hover:bg-[#16130F] hover:text-[#F2ECE1] hover:border-[#16130F]",
        secondary: "bg-[#E4D8C6] text-[#16130F] hover:bg-[#D7CBB8]",
        ghost: "hover:bg-[#E4D8C6]/70 hover:text-[#16130F]",
        link: "text-[#6E5A35] underline-offset-4 hover:underline",
        brand:
          "bg-[#A88A4E] text-[#16130F] shadow-glow hover:-translate-y-0.5 hover:bg-[#6E5A35] hover:text-[#F2ECE1]",
        hero: "bg-[#16130F] text-[#F2ECE1] shadow-elevated hover:-translate-y-0.5 hover:bg-[#6E5A35]",
        whatsapp: "bg-whatsapp text-whatsapp-foreground shadow-sm hover:brightness-105",
        glass:
          "border border-[#A88A4E] bg-transparent text-[#F2ECE1] backdrop-blur hover:bg-[#A88A4E] hover:text-[#16130F]",
        success: "bg-success text-success-foreground shadow-sm hover:brightness-105",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-12 px-6 text-sm",
        xl: "h-14 px-8 text-sm",
        icon: "h-9 w-9",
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
