"use client";

import { titleOf, type Wine } from "@/features/catalogue/model/wine";
import { ProductCard } from "@/ui/product-card";

type Props = {
  /** The seller's address, which the wine's page is under. */
  address: string;
  wine: Wine;
  /** Load the photo at once: a card on the first screens. */
  eager: boolean;
};

/**
 * A wine in the catalogue, opening its page: its photo, producer, name and vintage, and region; no
 * price.
 */
function WineCard({ address, wine, eager }: Props) {
  return (
    <ProductCard
      href={`/${address}/${wine.id}`}
      photoUrl={wine.photoUrl}
      eager={eager}
      overline={wine.producer}
      title={titleOf(wine)}
      detail={wine.region}
    />
  );
}

export { WineCard };
