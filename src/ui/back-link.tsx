import { ArrowLeft } from "lucide-react";
import Link from "next/link";

type Props = {
  href: string;
  children: React.ReactNode;
};

/** A quiet link back, above a page's content, with an arrow. */
function BackLink({ href, children }: Props) {
  return (
    <Link
      href={href}
      className="flex min-h-(--control-height) items-center gap-1 self-start text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft aria-hidden className="size-4" />
      {children}
    </Link>
  );
}

export { BackLink };
