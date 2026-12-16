"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { choiceUrl, type Language } from "@/platform/i18n/language";
import { LanguageSwitch } from "@/ui/language-switch";

type Props = {
  /** The switch's name: "Language", in the page's language. */
  label: string;
  /** The page's language. */
  language: Language;
};

/**
 * PT and EN, each to the address the browser is at, with `?lang=` and `choose=1`. Read in the
 * browser, not from the request: the header is the layout's, which Next.js keeps as the buyer moves
 * between a seller's pages, so the request it was drawn for may be another page's.
 */
function LanguageChoice({ label, language }: Props) {
  const path = usePathname();
  const query = useSearchParams().toString();
  const url = query ? `${path}?${query}` : path;
  const choices = (["pt", "en"] as const).map((choice) => ({
    label: choice.toUpperCase(),
    href: choiceUrl(url, choice),
    current: choice === language,
  }));
  return <LanguageSwitch label={label} choices={choices} />;
}

export { LanguageChoice };
