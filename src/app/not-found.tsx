import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageMessage } from "@/ui/page-message";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t("pageNotFound") };
}

export default async function NotFound() {
  const t = await getTranslations();
  return <PageMessage title={t("pageNotFound")} />;
}
