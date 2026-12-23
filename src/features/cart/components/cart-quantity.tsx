"use client";

import { useOptimistic, useState, useTransition } from "react";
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
  const [, startTransition] = useTransition();

  async function change(next: number) {
    setShown(next);
    setFailed(false);
    try {
      await changeQuantity(format, next);
    } catch {
      // Whatever the failure, the action changed nothing.
      setFailed(true);
    }
  }

  return (
    <QuantityForm
      action={(data) => change(Number(data.get("quantity")))}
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
      status={failed ? words.failed : undefined}
    />
  );
}

export { CartQuantity, type ChangeQuantity };
