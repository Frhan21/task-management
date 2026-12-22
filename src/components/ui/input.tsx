import * as React from "react";
import { cn } from "cn";

// Input bergaya garis bawah (ledger): hanya satu garis di bawah field. Fokus
// menambah kontras garis, bukan bayangan.
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 border-0 border-b border-input bg-transparent px-0 pt-2 pb-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:bg-foreground/[0.02] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:focus-visible:border-destructive md:text-sm",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
