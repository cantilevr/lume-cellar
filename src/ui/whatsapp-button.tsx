import { cn } from "cn";
import { MessageCircle } from "lucide-react";
import { buttonVariants } from "@/ui/button";

type Props = {
  href: string;
  children: React.ReactNode;
};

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
