import { FileText } from "lucide-react";

type Props = {
  /** The document, a PDF. */
  href: string;
  children: React.ReactNode;
};

/** A link to a document, with a file's icon, opening in a new tab. */
function DocumentLink({ href, children }: Props) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-(--control-height) items-center gap-2 self-start text-sm underline underline-offset-4"
    >
      <FileText aria-hidden className="size-4" />
      {children}
    </a>
  );
}

export { DocumentLink };
