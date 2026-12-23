import { useLocale, useTranslations } from "next-intl";
import { OfferRow } from "./offer-row";
import type { AddFormat, Format } from "@/features/wine/model/add";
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
  catalogueHref: string;
  askLink: string | undefined;
  /** None for a seller without WhatsApp. */
  addToCart: AddFormat | undefined;
  /** A full cart's formats, the only ones Add can still add to; none for a cart with room. */
  fullCart: Format[] | undefined;
};

function WinePage({ wine, catalogueHref, askLink, addToCart, fullCart }: Props) {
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
        <OfferList
          title={t("formats")}
          footnote={t("vatIncluded")}
          note={fullCart && t("cartFull")}
        >
          {wine.offers.map((offer) => (
            <OfferRow
              key={`${offer.volumeMl}.${offer.units}`}
              wineId={wine.id}
              offer={offer}
              addToCart={addToCart}
              fullCart={fullCart}
            />
          ))}
        </OfferList>
        {wine.sheetUrl && <DocumentLink href={wine.sheetUrl}>{t("sheet")}</DocumentLink>}
      </ProductLayout>
    </>
  );
}

export { WinePage };
