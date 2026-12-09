import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#245B66]/10 text-[#245B66]",
        lavender: "bg-[#F0EFF8] text-[#245B66]",
        ivory: "bg-[#F8F6F0] text-[#222B2D] border border-[#E5DEC9]",
        champagne: "bg-[#B69B70]/15 text-[#7A623C]",
        sage: "bg-[#A5B6A0]/20 text-[#2D4A30]",
        success: "bg-emerald-50 text-emerald-800 border border-emerald-200",
        warning: "bg-amber-50 text-amber-800 border border-amber-200",
        destructive: "bg-red-50 text-red-700 border border-red-200",
        outline: "border border-[#DCE1E1] text-[#4C5A5C]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
