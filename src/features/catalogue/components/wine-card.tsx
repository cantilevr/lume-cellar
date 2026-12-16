"use client";

import { titleOf, type Wine } from "@/features/catalogue/model/wine";
import { ProductCard } from "@/ui/product-card";

type Props = {
  wine: Wine;
  /** Load the photo at once: a card on the first screens. */
  eager: boolean;
};

/** A wine in the catalogue: its photo, producer, name and vintage, and region; no price. */
function WineCard({ wine, eager }: Props) {
  return (
    <ProductCard
      photoUrl={wine.photoUrl}
      eager={eager}
      overline={wine.producer}
      title={titleOf(wine)}
      detail={wine.region}
    />
  );
}

export { WineCard };
