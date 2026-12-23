"use client";

import { useCartChange } from "./cart-changes";
import { ButtonForm } from "@/ui/button-form";

type Props = {
  // The cart's `emptyCart`, bound to the seller's address by the route.
  emptyCart: () => Promise<void>;
  words: { empty: string; failed: string };
};

// Asks nothing: the cart is a few taps to rebuild. It calls nothing, so it fails only when the
// server never answers.
function CartEmpty({ emptyCart, words }: Props) {
  const { failed, change } = useCartChange();
  return (
    <ButtonForm
      action={() => change(emptyCart)}
      label={words.empty}
      wide
      status={failed ? words.failed : undefined}
    />
  );
}

export { CartEmpty };
