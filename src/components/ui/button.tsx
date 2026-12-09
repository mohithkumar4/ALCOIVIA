import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#245B66] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#245B66] text-white hover:bg-[#1C4952] shadow-sm hover:shadow",
        secondary:
          "bg-[#397B86] text-white hover:bg-[#2C646E] shadow-sm",
        pillLight:
          "bg-white text-[#222B2D] hover:bg-[#F8F6F0] shadow-sm hover:shadow-md",
        pillOutlineLight:
          "border border-white/60 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20",
        outline:
          "border border-[#245B66]/30 bg-transparent text-[#245B66] hover:bg-[#245B66]/5 hover:border-[#245B66]",
        ghost:
          "text-[#222B2D] hover:bg-[#F0EFF8] hover:text-[#245B66]",
        champagne:
          "bg-[#B69B70] text-white hover:bg-[#9E845C] shadow-sm",
        destructive:
          "bg-red-600 text-white hover:bg-red-700 shadow-sm",
      },
      size: {
        default: "h-10 px-6 py-2",
        sm: "h-8 px-4 text-xs",
        lg: "h-12 px-8 text-[15px]",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
