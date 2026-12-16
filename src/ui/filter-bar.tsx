"use client";

import Form from "next/form";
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
 * Filters as selects in a GET form. Without JavaScript, Apply sends it; with it, a change sends it
 * at once, and Next.js's `Form` makes it a client-side navigation that keeps the scroll. Apply is in
 * `noscript`, so a buyer with JavaScript never sees it. A value that isn't one of the select's still
 * shows, selected. Each select is keyed by its value, so a navigation that changes it, such as
 * "Clear filters", shows the new one.
 */
function FilterBar({ action, hidden, filters, all, apply, clear }: Props) {
  return (
    <Form
      action={action}
      scroll={false}
      prefetch={false}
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
          <NativeSelect
            key={filter.value ?? ""}
            className="w-full"
            name={filter.name}
            defaultValue={filter.value ?? ""}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
          >
            <NativeSelectOption value="">{all}</NativeSelectOption>
            {optionsOf(filter).map((value) => (
              <NativeSelectOption key={value} value={value}>
                {value}
              </NativeSelectOption>
            ))}
          </NativeSelect>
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

/** The select's values, with the address's own when it isn't one of them. */
function optionsOf({ values, value }: Filter) {
  return value === undefined || values.includes(value) ? values : [value, ...values];
}

export { FilterBar };
