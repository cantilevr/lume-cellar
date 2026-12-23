"use client";

import { startTransition, useOptimistic, useState } from "react";
import { useCartChanges } from "./cart-changes";
import type { Format } from "@/features/wine";
import { QuantityForm } from "@/ui/quantity-form";
import { QuantityStepper, stepped } from "@/ui/quantity-stepper";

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
  // What's typed, sent on leaving the field or on Enter.
  const [typed, setTyped] = useState<string>();
  const [failed, setFailed] = useState(false);
  // None while a change is sent, so each failure's status is new text, and heard.
  const [failedShown, setFailedShown] = useOptimistic(failed);
  const { startChange } = useCartChanges();

  async function change(next: number) {
    setShown(next);
    setFailedShown(false);
    startChange();
    try {
      await changeQuantity(format, next);
      setFailed(false);
    } catch {
      // Whatever the failure, the action changed nothing.
      setFailed(true);
    }
  }

  // A quantity typed, or one from minus and plus, sent unless it's the line's already; what isn't
  // a quantity, as an emptied field, isn't sent, and the line's own shows again.
  function send(text: string) {
    setTyped(undefined);
    if (QUANTITY.test(text) && Number(text) !== shown) {
      startTransition(() => change(Number(text)));
    }
  }

  return (
    <QuantityForm
      // Enter, or a submit from before hydration.
      action={(data) => send(String(data.get("quantity")))}
      onBlur={() => {
        if (typed !== undefined) send(typed);
      }}
      quantity={
        <QuantityStepper
          value={typed ?? String(shown)}
          onChange={setTyped}
          // From what's typed when it's a quantity, or else from the line's own.
          onStep={(by) => send(stepped(typed && QUANTITY.test(typed) ? typed : String(shown), by))}
          labels={words}
          minusDisabledAtMin
        />
      }
      status={failedShown ? words.failed : undefined}
    />
  );
}

export { CartQuantity, type ChangeQuantity };
