"use client";

import { startTransition, useOptimistic, useState } from "react";
import type { Format } from "@/features/wine";
import { QuantityForm } from "@/ui/quantity-form";
import { QuantityStepper } from "@/ui/quantity-stepper";

const QUANTITY = /^[1-9][0-9]?$/;

// The cart's `changeQuantity`, bound to the seller's address by the route.
type ChangeQuantity = (format: Format, quantity: number) => Promise<void>;

type Props = {
  format: Format;
  quantity: number;
  changeQuantity: ChangeQuantity;
  words: {
    quantity: string;
    decrease: string;
    increase: string;
    failed: string;
  };
};

function CartQuantity({ format, quantity, changeQuantity, words }: Props) {
  // The quantity sent, until the page renders again with the cart's own: the new one, or the
  // one before for a change that failed or changed nothing.
  const [shown, setShown] = useOptimistic(quantity);
  // What's typed that isn't a quantity, as an emptied field: shown, never sent.
  const [typed, setTyped] = useState<string>();
  const [failed, setFailed] = useState(false);
  // None while a change is sent, so each failure's status is new text, and heard.
  const [failedShown, setFailedShown] = useOptimistic(failed);

  async function change(next: number) {
    setShown(next);
    setFailedShown(false);
    try {
      await changeQuantity(format, next);
      setFailed(false);
    } catch {
      // Whatever the failure, the action changed nothing.
      setFailed(true);
    }
  }

  return (
    <QuantityForm
      action={(data) => {
        // Enter submits what typing it already sent; a submit from before hydration still goes.
        const next = Number(data.get("quantity"));
        if (next !== shown) return change(next);
      }}
      // Leaving the field with no quantity in it shows the line's own again.
      onBlur={() => setTyped(undefined)}
      quantity={
        <QuantityStepper
          value={typed ?? String(shown)}
          onChange={(text) => {
            if (!QUANTITY.test(text)) return setTyped(text);
            setTyped(undefined);
            startTransition(() => change(Number(text)));
          }}
          labels={words}
          minusDisabledAtMin
        />
      }
      status={failedShown ? words.failed : undefined}
    />
  );
}

export { CartQuantity, type ChangeQuantity };
