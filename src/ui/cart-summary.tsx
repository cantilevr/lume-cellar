type Props = {
  total: string;
  note: string;
};

function CartSummary({ total, note }: Props) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border p-4">
      <p className="text-lg font-semibold tabular-nums">{total}</p>
      <p className="text-xs text-muted-foreground">{note}</p>
    </div>
  );
}

export { CartSummary };
