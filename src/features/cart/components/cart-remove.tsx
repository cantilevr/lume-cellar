"use client";

import { Trash2 } from "lucide-react";
import { useCartChange } from "./cart-changes";
import type { Format } from "@/features/wine";
import { ButtonForm } from "@/ui/button-form";

// The cart's `removeLine`, bound to the seller's address by the route.
type RemoveLine = (format: Format) => Promise<void>;

type Props = {
  format: Format;
  removeLine: RemoveLine;
  words: { remove: string; failed: string };
};

// The line stays until the page renders again without it.
function CartRemove({ format, removeLine, words }: Props) {
  const { failed, change } = useCartChange();
  return (
    <ButtonForm
      action={() => change(() => removeLine(format))}
      icon={<Trash2 data-icon="inline-start" aria-hidden />}
      label={words.remove}
      status={failed ? words.failed : undefined}
    />
  );
}

export { CartRemove, type RemoveLine };
