"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { choiceUrl, type Language } from "@/platform/i18n/language";
import { LanguageSwitch } from "@/ui/language-switch";

type Props = {
  label: string;
  language: Language;
};

function LanguageChoice({ label, language }: Props) {
  // The browser's address, not the request's: Next.js keeps the layout as the buyer moves between a
  // seller's pages, so the request it was drawn for may be another page's.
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
