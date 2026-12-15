import { getLocale } from "next-intl/server";
import { htmlLangOf } from "@/platform/i18n/language";
import { Document } from "@/ui/document";

type Props = {
  children: React.ReactNode;
};

export default async function RootLayout({ children }: Props) {
  return <Document lang={htmlLangOf(await getLocale())}>{children}</Document>;
}
