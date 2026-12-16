import Link from "next/link";
import { buttonVariants } from "@/ui/button";

type Props = {
  href: string;
  children: React.ReactNode;
};

/** A link within the site, styled as an outline button. */
function ButtonLink({ href, children }: Props) {
  return (
    <Link href={href} className={buttonVariants({ variant: "outline" })}>
      {children}
    </Link>
  );
}

export { ButtonLink };
