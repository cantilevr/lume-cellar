type Props = {
  action: (data: FormData) => Promise<void> | void;
  // Leaving the form, the stepper's field with it.
  onBlur: () => void;
  quantity: React.ReactNode;
  // In a polite status region that's always there, so it's heard.
  status: string | undefined;
};

function QuantityForm({ action, onBlur, quantity, status }: Props) {
  return (
    <form action={action} onBlur={onBlur} className="flex flex-wrap items-center gap-2">
      {quantity}
      <span role="status" className="basis-full text-sm text-muted-foreground empty:sr-only">
        {status}
      </span>
    </form>
  );
}

export { QuantityForm };
