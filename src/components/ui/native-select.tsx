import * as React from "react";
import { cn } from "cn";

// Select bawaan browser dengan bentuk yang sama dengan Input: nyaman di ponsel dan
// bisa langsung dipakai react-hook-form.
function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      data-slot="native-select"
      className={cn(
        "h-11 w-full min-w-0 rounded-xl border border-input bg-card pr-2 pl-3 text-base shadow-[0_1px_2px_0_oklch(0.2_0.012_160/4%)] transition-[border-color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/15 md:text-sm dark:bg-input/20 [&>option]:bg-popover [&>option]:text-popover-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { NativeSelect };
