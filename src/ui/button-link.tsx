import { cn } from "cn";
import Link from "next/link";
import { buttonVariants } from "@/ui/button";

type Props = {
  href: string;
  /** Outline by default; ghost for a quieter action beside others. */
  variant?: "outline" | "ghost";
  children: React.ReactNode;
};

/** A link within the site, styled as a button. */
function ButtonLink({ href, variant = "outline", children }: Props) {
  return (
    <Link href={href} className={cn(buttonVariants({ variant }))}>
      {children}
    </Link>
  );
}

export { ButtonLink };
