"use client";

import Form from "next/form";
import { useState } from "react";
import { Button } from "@/ui/button";
import { ButtonLink } from "@/ui/button-link";
import { NativeSelect, NativeSelectOption } from "@/ui/native-select";

type Filter = {
  name: string;
  label: string;
  values: string[];
  value: string | undefined;
};

type Props = {
  action: string;
  hidden: Record<string, string>;
  filters: Filter[];
  all: string;
  apply: string;
  clear: { href: string; label: string } | undefined;
};

function FilterBar({ action, hidden, filters, all, apply, clear }: Props) {
  return (
    <Form
      action={action}
      scroll={false}
      className="grid grid-cols-2 items-end gap-2 md:grid-cols-[repeat(3,14rem)_auto]"
    >
      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {filters.map((filter, index) => (
        <label
          key={filter.name}
          className={`flex flex-col gap-1 text-sm ${index === 2 ? "col-span-2 md:col-span-1" : ""}`}
        >
          <span className="text-xs text-muted-foreground">{filter.label}</span>
          <FilterSelect filter={filter} all={all} />
        </label>
      ))}
      <div className="col-span-2 flex gap-2 md:col-span-1">
        <noscript>
          <Button type="submit">{apply}</Button>
        </noscript>
        {clear && (
          <ButtonLink href={clear.href} variant="ghost">
            {clear.label}
          </ButtonLink>
        )}
      </div>
    </Form>
  );
}

function FilterSelect({ filter, all }: { filter: Filter; all: string }) {
  const [value, setValue] = useState(filter.value ?? "");
  // A navigation that changes the address's value, as "Clear filters" or a back, shows it on the same
  // select, so focus stays on it.
  const [inAddress, setInAddress] = useState(filter.value);

  if (inAddress !== filter.value) {
    setInAddress(filter.value);
    setValue(filter.value ?? "");
  }

  return (
    <NativeSelect
      className="w-full"
      name={filter.name}
      value={value}
      onChange={(event) => {
        setValue(event.target.value);
        event.currentTarget.form?.requestSubmit();
      }}
    >
      <NativeSelectOption value="">{all}</NativeSelectOption>
      {optionsOf(filter).map((option) => (
        <NativeSelectOption key={option} value={option}>
          {option}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
}

function optionsOf({ values, value }: Filter) {
  return value === undefined || values.includes(value) ? values : [value, ...values];
}

export { FilterBar };
