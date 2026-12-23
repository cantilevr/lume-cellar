"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/ui/button";

type Props = {
  action: (data: FormData) => Promise<void>;
  /** The quantity's stepper. */
  quantity: React.ReactNode;
  submit: string;
  disabled: boolean;
  /** What the last submit did, in a polite status region that's always there, so it's heard. */
  status: string | undefined;
};

/** A quantity and a button that adds it: under a format, full width on phones. */
function AddForm({ action, quantity, submit, disabled, status }: Props) {
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      {quantity}
      <SubmitButton disabled={disabled}>{submit}</SubmitButton>
      <Status>{status}</Status>
    </form>
  );
}

/** Disabled while its form is sent too, so one press adds once. */
function SubmitButton({ children, disabled }: { children: string; disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" disabled={disabled || pending} className="flex-1 md:flex-none">
      {children}
    </Button>
  );
}

/** Empty while its form is sent, so each submit's own status is new text, and heard. */
function Status({ children }: { children: string | undefined }) {
  const { pending } = useFormStatus();
  return (
    <span
      role="status"
      className="basis-full text-sm text-muted-foreground empty:sr-only md:basis-auto"
    >
      {pending ? undefined : children}
    </span>
  );
}

export { AddForm };
