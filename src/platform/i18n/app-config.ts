import type {} from "next-intl";
import type { Language } from "./language";
import type { Messages } from "./messages";

declare module "next-intl" {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- module augmentation merges only an interface
  interface AppConfig {
    Locale: Language;
    Messages: Messages;
  }
}
