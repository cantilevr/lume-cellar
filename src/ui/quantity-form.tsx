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
    // Its parts are the row's, so its status, on a row of its own under the row's controls,
    // never moves them.
    <form action={action} onBlur={onBlur} className="contents">
      {quantity}
      <span
        role="status"
        className="order-last basis-full text-sm text-muted-foreground empty:sr-only"
      >
        {status}
      </span>
    </form>
  );
}

export { QuantityForm };
