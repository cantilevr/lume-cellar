"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/ui/button";

const min = 1;
const max = 99;

type Props = {
  value: string;
  onChange: (value: string) => void;
  labels: { quantity: string; decrease: string; increase: string };
};

function stepped(value: string, by: number) {
  const number = Number.parseInt(value, 10);
  return String(Math.min(max, Math.max(min, (Number.isNaN(number) ? min : number) + by)));
}

/** A quantity from 1 to 99, `name="quantity"`, inside a form; minus and plus change it. */
function QuantityStepper({ value, onChange, labels }: Props) {
  return (
    <div className="flex items-center rounded-lg border">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={labels.decrease}
        onClick={() => onChange(stepped(value, -1))}
      >
        <Minus />
      </Button>
      <input
        type="number"
        name="quantity"
        inputMode="numeric"
        min={min}
        max={max}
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
        disabled={Number(value) >= max}
        onClick={() => onChange(stepped(value, 1))}
      >
        <Plus />
      </Button>
    </div>
  );
}

export { QuantityStepper };
