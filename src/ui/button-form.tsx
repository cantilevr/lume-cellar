"use client";

import { cn } from "cn";
import { useFormStatus } from "react-dom";
import { Button } from "@/ui/button";

type Props = {
  action: () => Promise<void>;
  // Before the label, for the eye only.
  icon?: React.ReactNode;
  label: string;
  wide?: boolean;
  // In a polite status region that's always there, so it's heard.
  status: string | undefined;
};

function ButtonForm({ action, icon, label, wide = false, status }: Props) {
  return (
    // A small one's parts are its row's, as `QuantityForm`'s, so its status never moves the row's
    // controls.
    <form action={action} className={wide ? "flex w-full flex-col gap-1" : "contents"}>
      <SubmitButton wide={wide}>
        {icon}
        {label}
      </SubmitButton>
      <span
        role="status"
        className="order-last basis-full text-sm text-muted-foreground empty:sr-only"
      >
        {status}
      </span>
    </form>
  );
}

function SubmitButton({ children, wide }: { children: React.ReactNode; wide: boolean }) {
  // Disabled while its form is sent, so one press sends once.
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="ghost"
      size={wide ? "default" : "sm"}
      disabled={pending}
      className={cn(wide && "w-full")}
    >
      {children}
    </Button>
  );
}

export { ButtonForm };
