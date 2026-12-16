import { cn } from "cn";
import { MessageCircle } from "lucide-react";
import { buttonVariants } from "@/ui/button";

type Props = {
  /** A `wa.me` link. */
  href: string;
  children: React.ReactNode;
};

/** A link to a WhatsApp conversation, styled as a button, opening in a new tab. */
function WhatsAppButton({ href, children }: Props) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(buttonVariants({ variant: "outline" }), "w-full md:w-auto")}
    >
      <MessageCircle data-icon="inline-start" aria-hidden />
      {children}
    </a>
  );
}

export { WhatsAppButton };
