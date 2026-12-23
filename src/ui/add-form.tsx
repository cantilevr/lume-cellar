"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/ui/button";

type Props = {
  action: (data: FormData) => Promise<void>;
  quantity: React.ReactNode;
  submit: string;
  disabled: boolean;
  // In a polite status region that's always there, so it's heard.
  status: string | undefined;
};

function AddForm({ action, quantity, submit, disabled, status }: Props) {
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      {quantity}
      <SubmitButton disabled={disabled}>{submit}</SubmitButton>
      <Status>{status}</Status>
    </form>
  );
}

function SubmitButton({ children, disabled }: { children: string; disabled: boolean }) {
  // Disabled while its form is sent too, so one press adds once.
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" disabled={disabled || pending} className="flex-1 md:flex-none">
      {children}
    </Button>
  );
}

function Status({ children }: { children: string | undefined }) {
  // Empty while its form is sent, so each submit's own status is new text, and heard.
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
