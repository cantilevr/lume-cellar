type Props = {
  title: string;
  footnote: string;
  children: React.ReactNode;
};

function OfferList({ title, footnote, children }: Props) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-medium">{title}</h2>
      <ul className="flex flex-col divide-y rounded-lg border">{children}</ul>
      <p className="text-xs text-muted-foreground">{footnote}</p>
    </section>
  );
}

type ItemProps = {
  label: string;
  price: string;
};

function OfferItem({ label, price }: ItemProps) {
  return (
    <li className="flex items-baseline justify-between gap-3 p-3 text-sm">
      <span>{label}</span>
      <span className="font-medium tabular-nums">{price}</span>
    </li>
  );
}

export { OfferItem, OfferList };
