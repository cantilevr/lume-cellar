type Props = {
  title: string;
  footnote: string;
  /** Under the footnote, once. */
  note?: string;
  children: React.ReactNode;
};

function OfferList({ title, footnote, note, children }: Props) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-medium">{title}</h2>
      <ul className="flex flex-col divide-y rounded-lg border">{children}</ul>
      <p className="text-xs text-muted-foreground">{footnote}</p>
      {note && <p className="text-sm text-muted-foreground">{note}</p>}
    </section>
  );
}

type ItemProps = {
  size: string;
  price: string;
  /** Under the size and price on phones, beside them from `md`. */
  action?: React.ReactNode;
};

function OfferItem({ size, price, action }: ItemProps) {
  return (
    <li className="flex flex-col gap-3 p-3 md:flex-row md:items-center">
      <div className="flex flex-1 items-baseline justify-between gap-3 text-sm">
        <span>{size}</span>
        <span className="font-medium tabular-nums">{price}</span>
      </div>
      {action}
    </li>
  );
}

export { OfferItem, OfferList };
