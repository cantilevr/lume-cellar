"use client";

import { cn } from "cn";
import { useFormStatus } from "react-dom";
import { Button } from "@/ui/button";

type Props = {
  action: () => Promise<void>;
  // Before the label, for the eye only.
  icon?: React.ReactNode;
  label: string;
  // The box's width, as the cart's "Empty the cart"; else a small button, as a line's Remove.
  wide?: boolean;
  // In a polite status region that's always there, so it's heard.
  status: string | undefined;
};

function ButtonForm({ action, icon, label, wide = false, status }: Props) {
  return (
    <form action={action} className={cn("flex flex-col gap-1", wide ? "w-full" : "items-start")}>
      <SubmitButton wide={wide}>
        {icon}
        {label}
      </SubmitButton>
      <span role="status" className="text-sm text-muted-foreground empty:sr-only">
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
