import { cn } from "cn";
import { MessageCircle } from "lucide-react";
import { buttonVariants } from "@/ui/button";

type Props = {
  href: string;
  primary?: boolean;
  // A link has no disabled state: one without its address, still named a link, said disabled.
  disabled?: boolean;
  children: React.ReactNode;
};

function WhatsAppButton({ href, primary = false, disabled = false, children }: Props) {
  return (
    <a
      {...(disabled ? { role: "link", "aria-disabled": true } : { href })}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        buttonVariants({ variant: primary ? "default" : "outline" }),
        primary ? "w-full" : "w-full md:w-auto",
        "aria-disabled:pointer-events-none aria-disabled:opacity-50",
      )}
    >
      <MessageCircle data-icon="inline-start" aria-hidden />
      {children}
    </a>
  );
}

export { WhatsAppButton };
