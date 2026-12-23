import { cn } from "cn";
import Link from "next/link";
import { buttonVariants } from "@/ui/button";

type Props = {
  href: string;
  variant?: "default" | "outline" | "ghost";
  children: React.ReactNode;
};

function ButtonLink({ href, variant = "outline", children }: Props) {
  return (
    <Link href={href} className={cn(buttonVariants({ variant }))}>
      {children}
    </Link>
  );
}

export { ButtonLink };
