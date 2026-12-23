"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/ui/button";

const MIN = 1;
const MAX = 99;

type Props = {
  value: string;
  onChange: (value: string) => void;
  // Minus and plus, by one less or one more, where they do more than a change typed: the cart's
  // send at once. Else onChange, with the number stepped.
  onStep?: (by: -1 | 1) => void;
  labels: { quantity: string; decrease: string; increase: string };
  // The cart's: a line's quantity can't go below 1, so its minus is disabled there.
  minusDisabledAtMin?: boolean;
};

function stepped(value: string, by: number) {
  const number = Number.parseInt(value, 10);
  return String(Math.min(MAX, Math.max(MIN, (Number.isNaN(number) ? MIN : number) + by)));
}

function QuantityStepper({
  value,
  onChange,
  onStep = (by) => onChange(stepped(value, by)),
  labels,
  minusDisabledAtMin = false,
}: Props) {
  return (
    <div className="flex items-center rounded-lg border">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={labels.decrease}
        disabled={minusDisabledAtMin && Number(value) <= MIN}
        onClick={() => onStep(-1)}
      >
        <Minus />
      </Button>
      <input
        type="number"
        name="quantity"
        inputMode="numeric"
        min={MIN}
        max={MAX}
        step={1}
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={labels.quantity}
        className="h-(--control-height) w-12 [appearance:textfield] bg-transparent text-center text-sm tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={labels.increase}
        disabled={Number(value) >= MAX}
        onClick={() => onStep(1)}
      >
        <Plus />
      </Button>
    </div>
  );
}

export { QuantityStepper, stepped };
