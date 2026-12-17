import { useLocale, useTranslations } from "next-intl";
import { OfferRow } from "./offer-row";
import { productOf } from "@/features/wine/model/structured-data";
import { titleOf, type Wine } from "@/features/wine/model/wine";
import { formatAlcohol } from "@/platform/i18n/format";
import { BackLink } from "@/ui/back-link";
import { DocumentLink } from "@/ui/document-link";
import { FactList } from "@/ui/fact-list";
import { Gallery } from "@/ui/gallery";
import { OfferList } from "@/ui/offer-list";
import { ProductLayout } from "@/ui/product-layout";
import { ProductTitle } from "@/ui/product-title";
import { StructuredData } from "@/ui/structured-data";
import { TextSection } from "@/ui/text-section";
import { WhatsAppButton } from "@/ui/whatsapp-button";

type Props = {
  wine: Wine;
  /** The seller's catalogue, which "All wines" goes back to. */
  catalogueHref: string;
  /** "Ask on WhatsApp"'s link; none for a seller without WhatsApp. */
  askLink: string | undefined;
};

/**
 * A published wine, under the seller's header: its photo, its facts, the notes, each format with
 * its price, the technical sheet, and "Ask on WhatsApp". Each part only when the wine has it. And
 * the wine as schema.org's `Product`, for search engines.
 */
function WinePage({ wine, catalogueHref, askLink }: Props) {
  const t = useTranslations("wine");
  const language = useLocale();
  const facts = [
    { term: t("region"), value: wine.region },
    { term: t("grapes"), value: wine.grapes.length > 0 ? wine.grapes.join(", ") : null },
    { term: t("vintage"), value: wine.vintage === null ? null : String(wine.vintage) },
    { term: t("alcohol"), value: formatAlcohol(wine.alcohol, language) },
  ].filter((fact): fact is { term: string; value: string } => fact.value !== null);
  return (
    <>
      <StructuredData data={productOf(wine)} />
      <BackLink href={catalogueHref}>{t("backToCatalogue")}</BackLink>
      <ProductLayout
        media={<Gallery photoUrl={wine.photoUrl} />}
        action={askLink && <WhatsAppButton href={askLink}>{t("ask")}</WhatsAppButton>}
      >
        <ProductTitle overline={wine.producer} title={titleOf(wine)} />
        <FactList facts={facts} />
        {wine.notes && <TextSection title={t("notes")} text={wine.notes} />}
        <OfferList title={t("formats")} footnote={t("vatIncluded")}>
          {wine.offers.map((offer) => (
            <OfferRow key={offer.id} offer={offer} />
          ))}
        </OfferList>
        {wine.sheetUrl && <DocumentLink href={wine.sheetUrl}>{t("sheet")}</DocumentLink>}
      </ProductLayout>
    </>
  );
}

export { WinePage };
