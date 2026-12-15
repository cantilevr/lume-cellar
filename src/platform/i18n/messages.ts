import type { Language } from "./language";
import en from "./messages/en.json";
import pt from "./messages/pt.json";

type Messages = typeof pt;

const messages: Record<Language, Messages> = {
  pt: pt satisfies typeof en,
  en,
};

export { type Messages, messages };
