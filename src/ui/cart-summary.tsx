type Props = {
  total: string;
  note: string;
  action: React.ReactNode;
};

function CartSummary({ total, note, action }: Props) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border p-4">
      <p className="text-lg font-semibold tabular-nums">{total}</p>
      <p className="text-xs text-muted-foreground">{note}</p>
      <div className="flex flex-col gap-3 border-t pt-3">{action}</div>
    </div>
  );
}

export { CartSummary };
