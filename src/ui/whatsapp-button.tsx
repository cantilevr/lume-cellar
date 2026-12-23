import { cn } from "cn";
import { MessageCircle } from "lucide-react";
import { buttonVariants } from "@/ui/button";

type Props = {
  href: string;
  // The cart's Send leads its box, the box's width; a wine's Ask sits beside its title.
  primary?: boolean;
  children: React.ReactNode;
};

function WhatsAppButton({ href, primary = false, children }: Props) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        buttonVariants({ variant: primary ? "default" : "outline" }),
        primary ? "w-full" : "w-full md:w-auto",
      )}
    >
      <MessageCircle data-icon="inline-start" aria-hidden />
      {children}
    </a>
  );
}

export { WhatsAppButton };
