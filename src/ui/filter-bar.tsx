"use client";

import Form from "next/form";
import { useState } from "react";
import { Button } from "@/ui/button";
import { ButtonLink } from "@/ui/button-link";
import { NativeSelect, NativeSelectOption } from "@/ui/native-select";

type Filter = {
  /** The query's parameter: `producer`. */
  name: string;
  label: string;
  /** The values to pick from, after "All". */
  values: string[];
  /** The value in the address; none is "All". */
  value: string | undefined;
};

type Props = {
  /** The path the form goes to, its query made of the filters and `hidden`. */
  action: string;
  /** Parameters the form keeps in the query: `lang`. */
  hidden: Record<string, string>;
  filters: Filter[];
  /** "All": each select's first option, which sends an empty value. */
  all: string;
  apply: string;
  /** "Clear filters", to the page without them, when a filter is set. */
  clear: { href: string; label: string } | undefined;
};

/**
 * Three filters as selects in a GET form, side by side from `md`; on a phone, two a row and the
 * third alone. Without JavaScript, Apply sends the form; with it, a change sends it at once, and
 * Next.js's `Form` makes it a client-side navigation that keeps the scroll. Apply is in
 * `noscript`, so a buyer with JavaScript never sees it.
 */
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

/**
 * A filter's select, sending its form on a change. It follows the address: a navigation that
 * changes the value, such as "Clear filters" or the browser's back, shows the new one, on the same
 * select, so focus stays on it. A value that isn't one of the filter's still shows, selected.
 */
function FilterSelect({ filter, all }: { filter: Filter; all: string }) {
  const [value, setValue] = useState(filter.value ?? "");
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

/** The select's values, with the address's own when it isn't one of them. */
function optionsOf({ values, value }: Filter) {
  return value === undefined || values.includes(value) ? values : [value, ...values];
}

export { FilterBar };
