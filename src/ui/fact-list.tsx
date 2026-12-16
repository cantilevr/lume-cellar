type Props = {
  /** Each fact's name and value, in order. */
  facts: { term: string; value: string }[];
};

/** Facts as terms and their values, side by side. */
function FactList({ facts }: Props) {
  return (
    <dl className="grid grid-cols-[7rem_1fr] gap-x-4 gap-y-2 text-sm">
      {facts.map(({ term, value }) => (
        <div key={term} className="contents">
          <dt className="text-muted-foreground">{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export { FactList };
