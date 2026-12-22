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
  /** A Client Component's words come from the page, which has the messages. */
  words: { quantity: string; decrease: string; increase: string; add: string; added: string };
};

function AddToCart({ format, addToCart, words }: Props) {
  const [quantity, setQuantity] = useState("1");
  const [addedAt, setAddedAt] = useState<number>();
  useEffect(() => {
    if (addedAt === undefined) return;
    const timer = setTimeout(() => setAddedAt(undefined), addedFor);
    return () => clearTimeout(timer);
  }, [addedAt]);
  return (
    <AddForm
      action={async (data) => {
        // Each Add starts from no status, so its own "Added" is heard, and an unchanged one shows none.
        setAddedAt(undefined);
        const answer = await addToCart(format, Number(data.get("quantity")));
        if (answer === "added") setAddedAt(Date.now());
      }}
      quantity={<QuantityStepper value={quantity} onChange={setQuantity} labels={words} />}
      submit={words.add}
      status={addedAt === undefined ? undefined : words.added}
    />
  );
}

export { AddToCart };
