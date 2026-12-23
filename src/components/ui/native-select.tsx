import * as React from "react";
import { cn } from "cn";

// Select bawaan browser dengan gaya garis bawah yang sama dengan Input: nyaman di ponsel dan
// bisa langsung dipakai react-hook-form.
function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      data-slot="native-select"
      className={cn(
        "h-11 w-full min-w-0 border-0 border-b border-input bg-transparent pt-2 pr-1 pb-1 text-base transition-colors outline-none focus-visible:border-foreground focus-visible:bg-foreground/[0.02] disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive md:text-sm [&>option]:bg-popover [&>option]:text-popover-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { NativeSelect };
