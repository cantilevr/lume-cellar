type Props = {
  /** Small, above the title. */
  overline: string;
  title: string;
};

/** A product's page title, with a line above it. */
function ProductTitle({ overline, title }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm text-muted-foreground">{overline}</span>
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
    </div>
  );
}

export { ProductTitle };
