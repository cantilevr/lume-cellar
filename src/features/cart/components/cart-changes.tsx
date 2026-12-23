"use client";

import { createContext, use, useOptimistic, useState } from "react";
import { WhatsAppButton } from "@/ui/whatsapp-button";

type Changes = { changing: boolean; startChange: () => void };

const CartChangesContext = createContext<Changes>({ changing: false, startChange: () => {} });

// Whether a change to the cart is being sent: from when it starts until the page renders again with
// the cart it leaves, as an optimistic state, which every transition holds until it ends.
function CartChanges({ children }: { children: React.ReactNode }) {
  const [changing, setChanging] = useOptimistic(false);
  return (
    <CartChangesContext value={{ changing, startChange: () => setChanging(true) }}>
      {children}
    </CartChangesContext>
  );
}

function useCartChanges() {
  return use(CartChangesContext);
}

function useCartChange() {
  const [failed, setFailed] = useState(false);
  const [failedShown, setFailedShown] = useOptimistic(failed);
  const { startChange } = useCartChanges();

  // Called inside a transition, which the optimistic states need.
  async function change(action: () => Promise<void>) {
    // None while a change is sent, so each failure's status is new text, and heard.
    setFailedShown(false);
    startChange();
    try {
      await action();
      setFailed(false);
    } catch {
      // Whatever the failure, the action changed nothing.
      setFailed(true);
    }
  }

  return { failed: failedShown, change };
}

type SendProps = {
  href: string;
  children: React.ReactNode;
};

// Disabled while a change is sent: its message is the cart as last rendered.
function SendButton({ href, children }: SendProps) {
  const { changing } = useCartChanges();
  return (
    <WhatsAppButton href={href} primary disabled={changing}>
      {children}
    </WhatsAppButton>
  );
}

export { CartChanges, SendButton, useCartChange };
