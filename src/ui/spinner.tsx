import { cn } from "cn";
import { Loader2Icon } from "lucide-react";

/** A turning circle, for the eye only: what's loading is said beside it. */
function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <Loader2Icon
      data-slot="spinner"
      aria-hidden
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  );
}

export { Spinner };
