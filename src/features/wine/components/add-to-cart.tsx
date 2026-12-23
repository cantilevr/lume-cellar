"use client";

import { useEffect, useState } from "react";
import type { AddFormat, Format } from "@/features/wine/model/add";
import { AddForm } from "@/ui/add-form";
import { QuantityStepper } from "@/ui/quantity-stepper";

/** How long "Added" shows after an Add that added. */
const addedFor = 3000;

type Props = {
  format: Format;
  addToCart: AddFormat;
  /** For a format a full cart doesn't hold. */
  disabled: boolean;
  /** A Client Component's words come from the page, which has the messages. */
  words: {
    quantity: string;
    decrease: string;
    increase: string;
    add: string;
    added: string;
    failed: string;
  };
};

function AddToCart({ format, addToCart, disabled, words }: Props) {
  const [quantity, setQuantity] = useState("1");
  const [addedAt, setAddedAt] = useState<number>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (addedAt === undefined) return;
    const timer = setTimeout(() => setAddedAt(undefined), addedFor);
    return () => clearTimeout(timer);
  }, [addedAt]);
  return (
    <AddForm
      action={async (data) => {
        // An unchanged Add ends with no "Added", even within the last one's 3 seconds.
        setAddedAt(undefined);
        setFailed(false);
        try {
          const answer = await addToCart(format, Number(data.get("quantity")));
          if (answer === "added") setAddedAt(Date.now());
        } catch {
          // Whatever the failure, the action changed nothing.
          setFailed(true);
        }
      }}
      quantity={<QuantityStepper value={quantity} onChange={setQuantity} labels={words} />}
      submit={words.add}
      disabled={disabled}
      status={failed ? words.failed : addedAt === undefined ? undefined : words.added}
    />
  );
}

export { AddToCart };
