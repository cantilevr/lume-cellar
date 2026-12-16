type Choice = {
  /** What the link shows: `PT`, `EN`. */
  label: string;
  href: string;
  /** The page's own language. */
  current: boolean;
};

type Props = {
  /** The switch's name for a screen reader: "Language". */
  label: string;
  choices: Choice[];
};

/**
 * The languages a page is in, each a link, the page's own marked. Plain links, not Next.js's `Link`:
 * a prefetch would follow one unasked, and a full load is what changes `<html lang>`. `nofollow`,
 * since a search engine reaches each language by its own address.
 */
function LanguageSwitch({ label, choices }: Props) {
  return (
    <nav aria-label={label} className="flex items-center gap-1 text-sm">
      {choices.map((choice) => (
        <a
          key={choice.label}
          href={choice.href}
          rel="nofollow"
          aria-current={choice.current ? "true" : undefined}
          className={`flex min-h-(--control-height) items-center rounded px-1.5 ${choice.current ? "font-semibold" : "text-muted-foreground hover:text-foreground"}`}
        >
          {choice.label}
        </a>
      ))}
    </nav>
  );
}

export { LanguageSwitch };
