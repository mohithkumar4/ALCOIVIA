import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[110px] w-full rounded-xl border border-[#DCE1E1] bg-white px-4 py-3 text-sm text-[#222B2D] placeholder:text-[#7A888A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#245B66]/30 focus-visible:border-[#245B66] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
